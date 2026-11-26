import { describe, expect, it } from "vitest";
import { getSeedOrders } from "@/data/seed-orders";
import { buildOrder, invoiceAllowed, nextReference, validateCard } from "./checkout";
import { normaliseTicketCode, seededRandom } from "./codes";
import { buildIcs, fold, utcStamp } from "./ics";
import { type Draft, emptyDraft, newAttendee } from "./registration";

const SEED_ORDERS = getSeedOrders();

const NOW = new Date("2026-11-25T16:00:00Z");
const good = { name: "Tanis Reimer", number: "4242 4242 4242 4242", expiry: "08/29", cvc: "123" };

function draft(): Draft {
  return {
    ...emptyDraft(),
    promoCode: "MEMBER27",
    attendees: [
      newAttendee({ ticketTypeId: "full", firstName: "Tanis", lastName: "Reimer", email: "TANIS@x.example", organization: "Broadway Dental", profession: "Dentist", licenceNumber: "DDS-01234", sessionIds: ["w201"] }),
      newAttendee({ ticketTypeId: "virtual", firstName: "Wade", lastName: "Bear", email: "wade@x.example", organization: "Broadway Dental", profession: "Dentist", licenceNumber: "DDS-04321", sessionIds: ["s103"] }),
    ],
  };
}

describe("demo card", () => {
  it("accepts the test card", () => {
    expect(validateCard(good, NOW)).toEqual({});
  });
  it("refuses any other number, past expiry and a short code", () => {
    const e = validateCard({ name: "", number: "4111 1111 1111 1111", expiry: "10/26", cvc: "1" }, NOW);
    expect(Object.keys(e).sort()).toEqual(["card-cvc", "card-expiry", "card-name", "card-number"]);
  });
  it("treats the current month as still valid", () => {
    expect(validateCard({ ...good, expiry: "11/26" }, NOW)).toEqual({});
  });
});

describe("building an order", () => {
  const order = buildOrder(draft(), SEED_ORDERS, { method: "demo-card", card: good }, NOW, seededRandom(7));

  it("issues a valid, unique ticket code to each attendee", () => {
    const codes = order.attendees.map((a) => a.ticketCode);
    expect(new Set(codes).size).toBe(2);
    for (const c of codes) expect(normaliseTicketCode(c)).toBe(c);
    const seedCodes = new Set(SEED_ORDERS.flatMap((o) => o.attendees.map((a) => a.ticketCode)));
    for (const c of codes) expect(seedCodes.has(c)).toBe(false);
  });

  it("follows on from the last reference", () => {
    expect(order.reference).toBe(nextReference(SEED_ORDERS));
    expect(nextReference([...SEED_ORDERS, order])).not.toBe(order.reference);
  });

  it("keeps only the last four digits of the card", () => {
    expect(order.payment).toEqual({ method: "demo-card", last4: "4242", status: "paid" });
    expect(JSON.stringify(order)).not.toContain("4242424242424242");
  });

  it("prices with the promo and lower-cases emails", () => {
    expect(order.promoCode).toBe("MEMBER27");
    expect(order.pricing.discountCents).toBe(8925);
    expect(order.attendees[0].email).toBe("tanis@x.example");
  });

  it("only offers invoices to groups of three or more and exhibitors", () => {
    expect(invoiceAllowed(draft())).toBe(false);
    const d = draft();
    d.attendees[1].ticketTypeId = "booth";
    expect(invoiceAllowed(d)).toBe(true);
  });
});

describe("calendar file", () => {
  const order = buildOrder(draft(), SEED_ORDERS, { method: "invoice" }, NOW, seededRandom(9));
  const [inPerson, virtual] = order.attendees;

  it("converts Saskatchewan time to UTC (UTC-6 all year)", () => {
    expect(utcStamp("2027-04-22", "08:30")).toBe("20270422T143000Z");
  });

  it("has one event per day plus plenaries and booked sessions", () => {
    const ics = buildIcs(inPerson, "https://example.test", NOW);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    // 3 days + P1, P2, AGM, P3 + W201
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(8);
    expect(ics).toContain("TCU Place");
  });

  it("puts the join link in a virtual pass's calendar", () => {
    const ics = buildIcs(virtual, "https://example.test", NOW).replace(/\r\n /g, "");
    expect(ics).toContain(`https://example.test/join?t=${virtual.ticketCode}`);
    expect(ics).not.toContain("TCU Place, 35");
  });

  it("folds long lines at 75 bytes", () => {
    const line = "DESCRIPTION:" + "é".repeat(60);
    for (const part of fold(line).split("\r\n")) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
  });
});
