import { describe, expect, it } from "vitest";
import { normaliseTicketCode } from "@/lib/codes";
import { promoUses, sessionSeats, ticketSeats } from "@/lib/capacity";
import { PROMOS } from "./promos";
import { getSeedOrders } from "./seed-orders";
import { BOOKABLE, SESSION_BY_ID } from "./sessions";
import { TICKETS } from "./tickets";

const SEED_ORDERS = getSeedOrders();

const attendees = SEED_ORDERS.flatMap((o) => o.attendees);

describe("seed data", () => {
  it("is deterministic in size", () => {
    expect(attendees.length).toBe(312 + 97 + 241 + 52 + 19);
    // The browser and Node must build the same seed, or references and codes drift.
    expect(SEED_ORDERS.length).toBe(406);
    expect(SEED_ORDERS[405].reference).toBe("R27-1406");
  });

  it("never oversells a ticket type", () => {
    for (const t of TICKETS) expect(ticketSeats(SEED_ORDERS, t.id).taken).toBeLessThanOrEqual(t.capacity);
  });

  it("never overbooks a session", () => {
    for (const s of BOOKABLE) {
      const seats = sessionSeats(SEED_ORDERS, s.id);
      expect(seats && seats.taken).toBeLessThanOrEqual(s.capacity ?? Infinity);
    }
  });

  it("fills at least one workshop, so the full state is visible", () => {
    expect(BOOKABLE.some((s) => sessionSeats(SEED_ORDERS, s.id)?.status === "full")).toBe(true);
  });

  it("gives every attendee a unique, valid ticket code", () => {
    const codes = attendees.map((a) => a.ticketCode);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of codes) expect(normaliseTicketCode(c)).toBe(c);
  });

  it("only books virtual passes into streamed sessions, and day passes into their day", () => {
    for (const a of attendees) {
      for (const id of a.sessionIds) {
        const s = SESSION_BY_ID[id];
        if (a.ticketTypeId === "virtual") expect(s.streamed).toBe(true);
        if (a.ticketTypeId === "day") expect(s.day).toBe(a.day);
      }
      if (a.ticketTypeId === "booth") expect(a.sessionIds).toEqual([]);
    }
  });

  it("respects promo use limits", () => {
    for (const p of PROMOS) if (p.maxUses !== null) expect(promoUses(SEED_ORDERS, p.code)).toBeLessThanOrEqual(p.maxUses);
  });

  it("uses up the speaker code exactly", () => {
    expect(promoUses(SEED_ORDERS, "SPEAKER")).toBe(18);
  });
});
