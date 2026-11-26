import { describe, expect, it } from "vitest";
import { getSeedOrders } from "@/data/seed-orders";
import {
  creditsFor, type Draft, emptyDraft, fieldId, newAttendee, pruneSessions, sessionSeatsLeft, sessionsFor, ticketPlacesLeft,
  timeSlots, validateAttendees, validatePurchaser, validateSessions,
} from "./registration";

const SEED_ORDERS = getSeedOrders();

function filled(over: Partial<ReturnType<typeof newAttendee>> = {}) {
  return newAttendee({
    ticketTypeId: "full", firstName: "Tanis", lastName: "Reimer", email: "tanis@broadwaydental.example",
    organization: "Broadway Dental Centre", profession: "Registered dental hygienist", licenceNumber: "RDH-04821", ...over,
  });
}
function draftWith(...attendees: ReturnType<typeof newAttendee>[]): Draft {
  return { ...emptyDraft(), attendees };
}

describe("attendee validation", () => {
  it("accepts a complete attendee", () => {
    expect(validateAttendees(draftWith(filled()), SEED_ORDERS)).toEqual({});
  });

  it("requires a pass, names, email and organization", () => {
    const a = newAttendee();
    const errors = validateAttendees(draftWith(a), SEED_ORDERS);
    for (const f of ["ticket", "firstName", "lastName", "email", "organization"]) expect(errors[fieldId(a.id, f)]).toBeTruthy();
  });

  it("asks a day-pass holder which day", () => {
    const a = filled({ ticketTypeId: "day" });
    expect(validateAttendees(draftWith(a), SEED_ORDERS)[fieldId(a.id, "day")]).toMatch(/which day/);
  });

  it("checks the licence format but not for practice managers", () => {
    const bad = filled({ licenceNumber: "12" });
    expect(validateAttendees(draftWith(bad), SEED_ORDERS)[fieldId(bad.id, "licenceNumber")]).toMatch(/RDH-04821/);
    const pm = filled({ profession: "Practice manager", licenceNumber: "" });
    expect(validateAttendees(draftWith(pm), SEED_ORDERS)[fieldId(pm.id, "licenceNumber")]).toBeUndefined();
  });

  it("needs a student ID for the student pass", () => {
    const s = filled({ ticketTypeId: "student", profession: "", licenceNumber: "" });
    const errors = validateAttendees(draftWith(s), SEED_ORDERS);
    expect(errors[fieldId(s.id, "studentId")]).toBeTruthy();
    expect(errors[fieldId(s.id, "licenceNumber")]).toBeUndefined();
  });

  it("rejects the same email twice in one group", () => {
    const a = filled();
    const b = filled({ firstName: "Leah" });
    expect(validateAttendees(draftWith(a, b), SEED_ORDERS)[fieldId(b.id, "email")]).toMatch(/same email/);
  });
});

describe("capacity inside a group", () => {
  it("counts other attendees in the same order against places left", () => {
    const a = filled({ ticketTypeId: "booth" });
    const b = filled({ ticketTypeId: "booth", email: "b@x.example" });
    const d = draftWith(a, b);
    expect(ticketPlacesLeft("booth", SEED_ORDERS, d, a.id)).toBe(ticketPlacesLeft("booth", SEED_ORDERS, d, b.id));
    expect(ticketPlacesLeft("booth", SEED_ORDERS, d)).toBe(24 - 19 - 2);
  });

  it("flags a full workshop", () => {
    const a = filled({ sessionIds: ["w101"] });
    expect(sessionSeatsLeft("w101", SEED_ORDERS, draftWith(a), a.id)).toBe(0);
    expect(Object.values(validateSessions(draftWith(a), SEED_ORDERS))[0]).toMatch(/W101 filled up/);
  });

  it("doesn't use seats for virtual attendees", () => {
    const v = filled({ ticketTypeId: "virtual", sessionIds: ["s103"] });
    expect(validateSessions(draftWith(v), SEED_ORDERS)).toEqual({});
  });
});

describe("sessions and credits", () => {
  it("offers virtual passes only streamed sessions", () => {
    expect(sessionsFor("virtual", null).every((s) => s.streamed)).toBe(true);
  });

  it("offers day passes only that day", () => {
    expect(sessionsFor("day", "fri").every((s) => s.day === "fri")).toBe(true);
  });

  it("groups overlapping sessions into one choice", () => {
    const slots = timeSlots(sessionsFor("full", null));
    const thuMorning = slots.find((s) => s.key === "thu-10:30");
    expect(thuMorning?.sessions.map((s) => s.id).sort()).toEqual(["s102", "s103", "w101"]);
  });

  it("counts included plenaries plus booked sessions", () => {
    expect(creditsFor({ ticketTypeId: "full", day: null, sessionIds: [] })).toBe(4.5);
    expect(creditsFor({ ticketTypeId: "full", day: null, sessionIds: ["w201", "s204"] })).toBe(8.5);
    expect(creditsFor({ ticketTypeId: "day", day: "thu", sessionIds: [] })).toBe(1.5);
    expect(creditsFor({ ticketTypeId: "booth", day: null, sessionIds: [] })).toBe(0);
  });

  it("drops sessions a new pass can't book", () => {
    const a = pruneSessions(filled({ ticketTypeId: "virtual", sessionIds: ["s102", "s103"] }));
    expect(a.sessionIds).toEqual(["s103"]);
  });

  it("flags two sessions at the same time", () => {
    const a = filled({ sessionIds: ["s102", "s103"] });
    expect(Object.values(validateSessions(draftWith(a), SEED_ORDERS)).join()).toMatch(/same time/);
  });
});

describe("purchaser", () => {
  it("needs nothing extra when the first attendee pays", () => {
    expect(validatePurchaser(draftWith(filled()))).toEqual({});
  });
  it("validates a separate payer", () => {
    const d = { ...draftWith(filled()), purchaserIsFirst: false, purchaser: { name: "", email: "x", phone: "12", organization: "" } };
    expect(Object.keys(validatePurchaser(d)).sort()).toEqual(["purchaser-email", "purchaser-name", "purchaser-phone"]);
  });
});
