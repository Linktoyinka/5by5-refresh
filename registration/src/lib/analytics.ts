import { EVENT } from "@/data/event";
import { PROMOS } from "@/data/promos";
import { BOOKABLE, SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID, TICKETS } from "@/data/tickets";
import { sessionBooked } from "@/lib/capacity";
import { type ArrivalState, arrival } from "@/lib/checkin";
import { creditsFor, includedFor } from "@/lib/registration";
import type { Attendee, Order, Session, TicketTypeId } from "@/lib/types";

/** Calendar date in Saskatchewan (UTC-6, no DST) for an ISO instant. */
export function localDate(iso: string): string {
  return new Date(new Date(iso).getTime() - 6 * 3600000).toISOString().slice(0, 10);
}

export interface DayPoint {
  date: string;
  added: number;
  total: number;
}

/** Attendees registered per day, with a running total, with every day filled in. */
export function registrationsByDay(orders: Order[], from = "2026-09-14", to?: string): DayPoint[] {
  const perDay = new Map<string, number>();
  for (const o of orders) {
    const d = localDate(o.createdAt);
    perDay.set(d, (perDay.get(d) ?? 0) + o.attendees.length);
  }
  const last = to ?? [...perDay.keys()].sort().at(-1) ?? from;
  const points: DayPoint[] = [];
  let total = 0;
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${last}T00:00:00Z`); t += 86400000) {
    const date = new Date(t).toISOString().slice(0, 10);
    const added = perDay.get(date) ?? 0;
    total += added;
    points.push({ date, added, total });
  }
  return points;
}

export interface TicketRevenue {
  ticketId: TicketTypeId;
  name: string;
  attendees: number;
  /** Ticket price plus lab fees, less discounts. Tax is reported separately. */
  netCents: number;
}

export function revenueByTicket(orders: Order[]): TicketRevenue[] {
  const rows = new Map<TicketTypeId, TicketRevenue>(
    TICKETS.map((t) => [t.id, { ticketId: t.id, name: t.name, attendees: 0, netCents: 0 }]),
  );
  for (const o of orders) {
    for (const line of o.pricing.lines) {
      const a = o.attendees.find((x) => x.id === line.attendeeId);
      if (!a) continue;
      const row = rows.get(a.ticketTypeId)!;
      row.attendees += 1;
      row.netCents += line.ticketCents + line.feesCents - line.discountCents;
    }
  }
  return [...rows.values()];
}

export interface Totals {
  orders: number;
  attendees: number;
  netCents: number;
  gstCents: number;
  pstCents: number;
  grossCents: number;
  invoicedCents: number;
  discountCents: number;
}

export function totals(orders: Order[]): Totals {
  const t: Totals = { orders: orders.length, attendees: 0, netCents: 0, gstCents: 0, pstCents: 0, grossCents: 0, invoicedCents: 0, discountCents: 0 };
  for (const o of orders) {
    t.attendees += o.attendees.length;
    t.netCents += o.pricing.taxableCents;
    t.gstCents += o.pricing.gstCents;
    t.pstCents += o.pricing.pstCents;
    t.grossCents += o.pricing.totalCents;
    t.discountCents += o.pricing.discountCents;
    if (o.payment.status === "invoiced") t.invoicedCents += o.pricing.totalCents;
  }
  return t;
}

export interface PromoStat {
  code: string;
  label: string;
  uses: number;
  maxUses: number | null;
  discountCents: number;
  status: "active" | "used up" | "expired";
}

/** Uses include redemptions recorded before this demo's data (priorUses). */
export function promoStats(orders: Order[], now: string): PromoStat[] {
  return PROMOS.map((p) => {
    const mine = orders.filter((o) => o.promoCode === p.code);
    const uses = p.priorUses + mine.length;
    const expired = p.validUntil !== null && Date.parse(now) > Date.parse(p.validUntil);
    return {
      code: p.code,
      label: p.label,
      uses,
      maxUses: p.maxUses,
      discountCents: mine.reduce((s, o) => s + o.pricing.discountCents, 0),
      status: expired ? "expired" : p.maxUses !== null && uses >= p.maxUses ? "used up" : "active",
    };
  });
}

export interface SessionFill {
  session: Session;
  taken: number;
  capacity: number;
}

/** Seats taken in every booked session and workshop, workshops first. */
export function sessionFill(orders: Order[]): SessionFill[] {
  return BOOKABLE.filter((s) => s.capacity !== null)
    .map((s) => ({ session: s, taken: sessionBooked(orders, s.id), capacity: s.capacity! }))
    .sort((a, b) => (a.session.kind === b.session.kind ? 0 : a.session.kind === "workshop" ? -1 : 1));
}

/**
 * Credits earned so far: in-person attendees earn the sessions on days they
 * checked in; virtual credits come from watch time after the event, so they
 * are not counted here.
 */
export function creditsEarned(a: Attendee, state: Map<string, ArrivalState>): number {
  const t = TICKET_BY_ID[a.ticketTypeId];
  if (t.attendance !== "in-person") return 0;
  const sessions = [...includedFor(a.ticketTypeId, a.day), ...a.sessionIds.map((id) => SESSION_BY_ID[id]).filter(Boolean)];
  const sum = sessions.filter((s) => arrival(state, a.ticketCode, s.day).checkedIn).reduce((n, s) => n + s.credits, 0);
  return Math.min(EVENT.creditCap, sum);
}

export interface CreditBand {
  label: string;
  min: number;
  max: number;
  attendees: number;
}

/** How many attendees are booked into each band of credits (exhibitors excluded). */
export function creditBands(attendees: Attendee[]): CreditBand[] {
  const bands: CreditBand[] = [
    { label: "Under 4", min: 0, max: 3.99, attendees: 0 },
    { label: "4 to 7.5", min: 4, max: 7.99, attendees: 0 },
    { label: "8 to 11.5", min: 8, max: 11.99, attendees: 0 },
    { label: "12 to 15.5", min: 12, max: 15.99, attendees: 0 },
    { label: "16 to 18", min: 16, max: 18, attendees: 0 },
  ];
  for (const a of attendees) {
    if (a.ticketTypeId === "booth") continue;
    const c = creditsFor(a);
    const band = bands.find((b) => c >= b.min && c <= b.max);
    if (band) band.attendees += 1;
  }
  return bands;
}
