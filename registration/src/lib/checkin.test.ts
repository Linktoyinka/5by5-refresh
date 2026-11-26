import { describe, expect, it } from "vitest";
import { getSeedOrders } from "@/data/seed-orders";
import { arrival, buildState, countArrivals, deskClock, deskTime, expectedOn, resolveScan, searchAttendees, seedCheckIns } from "./checkin";
import type { Attendee, CheckInEvent } from "./types";

const SEED_ORDERS = getSeedOrders();

const attendees = SEED_ORDERS.flatMap((o) => o.attendees);
const byCode = new Map(attendees.map((a) => [a.ticketCode, a]));
const find = (fn: (a: Attendee) => boolean) => attendees.find(fn)!;
const full = find((a) => a.ticketTypeId === "full");
const virtual = find((a) => a.ticketTypeId === "virtual");
const friDay = find((a) => a.ticketTypeId === "day" && a.day === "fri");
const booth = find((a) => a.ticketTypeId === "booth");
const ev = (ticketCode: string, action: "in" | "undo", at = "2027-04-22T14:50:00Z"): CheckInEvent => ({ ticketCode, day: "thu", action, at, station: "Lobby desk 1" });

describe("check-in state", () => {
  it("starts with nobody checked in", () => {
    expect(arrival(buildState([]), full.ticketCode, "thu").checkedIn).toBe(false);
  });

  it("checks in, then undo, then in again; the last event wins", () => {
    const s1 = buildState([ev(full.ticketCode, "in")]);
    expect(arrival(s1, full.ticketCode, "thu")).toMatchObject({ checkedIn: true, station: "Lobby desk 1" });
    const s2 = buildState([ev(full.ticketCode, "in"), ev(full.ticketCode, "undo")]);
    expect(arrival(s2, full.ticketCode, "thu").checkedIn).toBe(false);
    const s3 = buildState([ev(full.ticketCode, "in"), ev(full.ticketCode, "undo"), ev(full.ticketCode, "in")]);
    expect(arrival(s3, full.ticketCode, "thu").checkedIn).toBe(true);
  });

  it("applies events in log order, even when a later undo has an earlier clock", () => {
    const s = buildState([ev(full.ticketCode, "in", "2027-04-22T15:00:00Z"), ev(full.ticketCode, "undo", "2027-04-22T14:00:00Z")]);
    expect(arrival(s, full.ticketCode, "thu").checkedIn).toBe(false);
  });

  it("keeps each day separate", () => {
    const s = buildState([ev(full.ticketCode, "in")]);
    expect(arrival(s, full.ticketCode, "fri").checkedIn).toBe(false);
  });
});

describe("scanning", () => {
  const empty = buildState([]);

  it("checks in a valid in-person ticket, even typed in lower case without dashes", () => {
    const typed = full.ticketCode.toLowerCase().replace(/-/g, "");
    expect(resolveScan(typed, byCode, empty, "thu")).toEqual({ kind: "checked-in", attendee: full });
  });

  it("reports an earlier check-in with its time and desk", () => {
    const s = buildState([ev(full.ticketCode, "in")]);
    expect(resolveScan(full.ticketCode, byCode, s, "thu")).toMatchObject({ kind: "already", at: "2027-04-22T14:50:00Z", station: "Lobby desk 1" });
  });

  it("sends virtual passes to their join link", () => {
    expect(resolveScan(virtual.ticketCode, byCode, empty, "thu").kind).toBe("virtual");
  });

  it("stops a day pass on the wrong day unless overridden", () => {
    expect(resolveScan(friDay.ticketCode, byCode, empty, "thu")).toMatchObject({ kind: "wrong-day", validDay: "fri" });
    expect(resolveScan(friDay.ticketCode, byCode, empty, "fri").kind).toBe("checked-in");
    expect(resolveScan(friDay.ticketCode, byCode, empty, "thu", true).kind).toBe("checked-in");
  });

  it("catches a mistyped character with the check digit", () => {
    const last = full.ticketCode.slice(-1);
    const typo = full.ticketCode.slice(0, -1) + (last === "A" ? "B" : "A");
    expect(resolveScan(typo, byCode, empty, "thu").kind).toBe("invalid");
  });

  it("tells a valid but unknown code apart from a typo", () => {
    expect(resolveScan("SAO-0000-0000", byCode, empty, "thu").kind).toBe("not-found");
  });
});

describe("counts and search", () => {
  it("expects exhibitors Thursday and Friday only", () => {
    expect(expectedOn(booth, "thu")).toBe(true);
    expect(expectedOn(booth, "sat")).toBe(false);
    expect(expectedOn(virtual, "thu")).toBe(false);
  });

  it("counts arrivals against registrations per pass", () => {
    const s = buildState([ev(full.ticketCode, "in"), ev(virtual.ticketCode, "in")]);
    const counts = countArrivals(attendees, s, "thu");
    expect(counts.map((c) => c.ticketId)).toEqual(["full", "day", "student", "booth"]);
    expect(counts.find((c) => c.ticketId === "full")).toMatchObject({ expected: 312, arrived: 1 });
    expect(counts.reduce((n, c) => n + c.arrived, 0)).toBe(1);
  });

  it("seeds a believable Thursday morning", () => {
    const s = buildState(seedCheckIns(SEED_ORDERS));
    const counts = countArrivals(attendees, s, "thu");
    const arrived = counts.reduce((n, c) => n + c.arrived, 0);
    const expected = counts.reduce((n, c) => n + c.expected, 0);
    expect(arrived / expected).toBeGreaterThan(0.5);
    expect(arrived / expected).toBeLessThan(0.7);
    expect(countArrivals(attendees, s, "fri").reduce((n, c) => n + c.arrived, 0)).toBe(0);
  });

  it("finds people by name, accent-free, and by code", () => {
    expect(searchAttendees(attendees, `${full.firstName} ${full.lastName}`.toLowerCase())).toContain(full);
    expect(searchAttendees(attendees, full.ticketCode)[0]).toBe(full);
    expect(searchAttendees(attendees, "   ")).toEqual([]);
  });
});

describe("desk clock", () => {
  it("runs from 8:42 am on the chosen day", () => {
    const opened = 1_000_000;
    expect(deskTime(deskClock("fri", opened, opened))).toBe("8:42 am");
    expect(deskTime(deskClock("fri", opened, opened + 5 * 60000))).toBe("8:47 am");
    expect(deskClock("fri", opened, opened).startsWith("2027-04-23")).toBe(true);
  });
});
