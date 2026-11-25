import { PROMOS } from "@/data/promos";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import type { DayId, Order, TicketTypeId } from "@/lib/types";

export type SeatStatus = "open" | "low" | "full";

export interface SeatCount {
  capacity: number;
  taken: number;
  remaining: number;
  status: SeatStatus;
}

export function seatCount(capacity: number, taken: number): SeatCount {
  const remaining = Math.max(0, capacity - taken);
  const lowAt = Math.max(5, Math.ceil(capacity * 0.1));
  return { capacity, taken, remaining, status: remaining === 0 ? "full" : remaining <= lowAt ? "low" : "open" };
}

const allAttendees = (orders: Order[]) => orders.flatMap((o) => o.attendees);

export function ticketsSold(orders: Order[], ticketId: TicketTypeId): number {
  return allAttendees(orders).filter((a) => a.ticketTypeId === ticketId).length;
}

export function ticketSeats(orders: Order[], ticketId: TicketTypeId, extra = 0): SeatCount {
  return seatCount(TICKET_BY_ID[ticketId].capacity, ticketsSold(orders, ticketId) + extra);
}

export function dayPassesSold(orders: Order[], day: DayId): number {
  return allAttendees(orders).filter((a) => a.ticketTypeId === "day" && a.day === day).length;
}

/** In-person bookings for a session. Virtual viewers never use a seat. */
export function sessionBooked(orders: Order[], sessionId: string): number {
  return allAttendees(orders).filter(
    (a) => a.sessionIds.includes(sessionId) && TICKET_BY_ID[a.ticketTypeId].attendance === "in-person",
  ).length;
}

/** Seats for a bookable session, or null for plenaries with no booking. */
export function sessionSeats(orders: Order[], sessionId: string, extra = 0): SeatCount | null {
  const s = SESSION_BY_ID[sessionId];
  if (!s || s.capacity === null) return null;
  return seatCount(s.capacity, sessionBooked(orders, sessionId) + extra);
}

export function promoUses(orders: Order[], code: string): number {
  const prior = PROMOS.find((p) => p.code === code)?.priorUses ?? 0;
  return prior + orders.filter((o) => o.promoCode === code).length;
}
