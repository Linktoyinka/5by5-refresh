import { EVENT } from "@/data/event";
import { TICKET_BY_ID, TICKETS } from "@/data/tickets";
import { normaliseTicketCode, seededRandom } from "@/lib/codes";
import type { Attendee, CheckInEvent, DayId, Order, TicketTypeId } from "@/lib/types";

/**
 * Check-in is an append-only log of "in" and "undo" events per ticket and day.
 * Events apply in log order (seed first, then this device's events as they were
 * appended), and the latest one for a ticket on a day decides its state. Two
 * desks or two browser tabs can work at once, and an undo never loses history.
 */

export interface ArrivalState {
  checkedIn: boolean;
  at: string | null;
  station: string | null;
}

const key = (code: string, day: DayId) => `${code}|${day}`;

export function buildState(events: CheckInEvent[]): Map<string, ArrivalState> {
  const state = new Map<string, ArrivalState>();
  for (const e of events) {
    state.set(key(e.ticketCode, e.day), e.action === "in" ? { checkedIn: true, at: e.at, station: e.station } : { checkedIn: false, at: null, station: null });
  }
  return state;
}

export function arrival(state: Map<string, ArrivalState>, code: string, day: DayId): ArrivalState {
  return state.get(key(code, day)) ?? { checkedIn: false, at: null, station: null };
}

/** Is this attendee expected in the building on this day? */
export function expectedOn(a: Attendee, day: DayId): boolean {
  const t = TICKET_BY_ID[a.ticketTypeId];
  if (t.attendance === "virtual") return false;
  if (t.days === "one") return a.day === day;
  if (t.id === "booth") return day !== "sat";
  return true;
}

export type ScanResult =
  | { kind: "checked-in"; attendee: Attendee }
  | { kind: "already"; attendee: Attendee; at: string; station: string | null }
  | { kind: "virtual"; attendee: Attendee }
  | { kind: "wrong-day"; attendee: Attendee; validDay: DayId | null }
  | { kind: "not-found"; code: string }
  | { kind: "invalid"; input: string };

/** Decides what a scan or typed code should do. Pure: the caller appends the event when kind is "checked-in". */
export function resolveScan(
  input: string,
  attendeesByCode: Map<string, Attendee>,
  state: Map<string, ArrivalState>,
  day: DayId,
  override = false,
): ScanResult {
  const code = normaliseTicketCode(input);
  if (!code) return { kind: "invalid", input };
  const attendee = attendeesByCode.get(code);
  if (!attendee) return { kind: "not-found", code };
  if (TICKET_BY_ID[attendee.ticketTypeId].attendance === "virtual") return { kind: "virtual", attendee };
  if (!override && !expectedOn(attendee, day)) return { kind: "wrong-day", attendee, validDay: attendee.day };
  const now = arrival(state, code, day);
  if (now.checkedIn && now.at) return { kind: "already", attendee, at: now.at, station: now.station };
  return { kind: "checked-in", attendee };
}

export interface TicketCount {
  ticketId: TicketTypeId;
  name: string;
  expected: number;
  arrived: number;
}

/** Arrivals against registrations for each in-person pass on one day. */
export function countArrivals(attendees: Attendee[], state: Map<string, ArrivalState>, day: DayId): TicketCount[] {
  return TICKETS.filter((t) => t.attendance === "in-person").map((t) => {
    const list = attendees.filter((a) => a.ticketTypeId === t.id && expectedOn(a, day));
    return {
      ticketId: t.id,
      name: t.name,
      expected: list.length,
      arrived: list.filter((a) => arrival(state, a.ticketCode, day).checkedIn).length,
    };
  });
}

/** Simple ranked search over name, organization, email and ticket code. */
export function searchAttendees(attendees: Attendee[], query: string, limit = 30): Attendee[] {
  const terms = query.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const code = normaliseTicketCode(query);
  const scored: Array<{ a: Attendee; score: number }> = [];
  for (const a of attendees) {
    if (code && a.ticketCode === code) {
      scored.push({ a, score: 100 });
      continue;
    }
    const name = plain(`${a.firstName} ${a.lastName}`);
    const hay = `${name} ${plain(a.organization)} ${plain(a.email)} ${a.ticketCode.toLowerCase()} ${plain(a.boothStaff)}`;
    if (!terms.every((t) => hay.includes(t))) continue;
    const score = terms.reduce((s, t) => s + (name.startsWith(t) || name.includes(` ${t}`) ? 3 : name.includes(t) ? 2 : 1), 0);
    scored.push({ a, score });
  }
  return scored
    .sort((x, y) => y.score - x.score || x.a.lastName.localeCompare(y.a.lastName))
    .slice(0, limit)
    .map((x) => x.a);
}

/**
 * Sample arrivals so the desk opens mid-morning on day one: about 60% of
 * Thursday's in-person attendees came through between 7:30 and 8:40 am.
 */
export function seedCheckIns(orders: Order[]): CheckInEvent[] {
  const rand = seededRandom(7301);
  const date = EVENT.days[0].date;
  const events: CheckInEvent[] = [];
  for (const a of orders.flatMap((o) => o.attendees)) {
    if (!expectedOn(a, "thu") || rand() > 0.6) continue;
    const minutes = Math.floor(Math.pow(rand(), 0.8) * 70);
    const t = new Date(`${date}T07:30:00-06:00`).getTime() + minutes * 60000 + Math.floor(rand() * 60) * 1000;
    events.push({ ticketCode: a.ticketCode, day: "thu", action: "in", at: new Date(t).toISOString(), station: rand() < 0.55 ? "Lobby desk 1" : "Lobby desk 2" });
  }
  return events.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

/**
 * The demo runs months before the event, so the desk keeps an event-day clock:
 * the chosen day at 8:42 am, moving forward in real time from when the desk opened.
 */
export function deskClock(day: DayId, openedAt: number, now: number = Date.now()): string {
  const date = EVENT.days.find((d) => d.id === day)!.date;
  const base = new Date(`${date}T08:42:00-06:00`).getTime();
  return new Date(base + Math.max(0, now - openedAt)).toISOString();
}

/** "8:47 am" in Saskatchewan time. */
export function deskTime(iso: string): string {
  const d = new Date(new Date(iso).getTime() - 6 * 3600000);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h >= 12 ? "pm" : "am"}`;
}
