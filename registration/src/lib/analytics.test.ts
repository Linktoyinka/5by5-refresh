import { describe, expect, it } from "vitest";
import { DEMO_NOW } from "@/data/event";
import { getSeedOrders } from "@/data/seed-orders";
import { creditBands, creditsEarned, localDate, promoStats, registrationsByDay, revenueByTicket, sessionFill, totals } from "./analytics";
import { buildState } from "./checkin";
import { attendeesCsv, csvCell, ordersCsv, toCsv } from "./csv";

const SEED_ORDERS = getSeedOrders();

const attendees = SEED_ORDERS.flatMap((o) => o.attendees);

describe("dashboard figures", () => {
  it("dates orders in Saskatchewan time", () => {
    expect(localDate("2026-10-07T03:30:00Z")).toBe("2026-10-06");
  });

  it("fills every day and ends on the attendee count", () => {
    const pts = registrationsByDay(SEED_ORDERS, "2026-09-14", "2026-11-25");
    expect(pts[0].date).toBe("2026-09-14");
    expect(pts.at(-1)!.date).toBe("2026-11-25");
    expect(pts).toHaveLength(73);
    expect(pts.at(-1)!.total).toBe(attendees.length);
  });

  it("splits revenue by pass so it adds up to the pre-tax total", () => {
    const rows = revenueByTicket(SEED_ORDERS);
    const sum = rows.reduce((s, r) => s + r.netCents, 0);
    expect(sum).toBe(totals(SEED_ORDERS).netCents);
    expect(rows.reduce((s, r) => s + r.attendees, 0)).toBe(attendees.length);
  });

  it("totals tax and the grand total consistently", () => {
    const t = totals(SEED_ORDERS);
    expect(t.netCents + t.gstCents + t.pstCents).toBe(t.grossCents);
  });

  it("reports promo status", () => {
    const stats = Object.fromEntries(promoStats(SEED_ORDERS, DEMO_NOW).map((p) => [p.code, p]));
    expect(stats.SPEAKER.status).toBe("used up");
    expect(stats.FALLSUMMIT.status).toBe("expired");
    expect(stats.MEMBER27.status).toBe("active");
    expect(stats.MEMBER27.discountCents).toBeGreaterThan(0);
  });

  it("lists workshops first and never shows more seats taken than exist", () => {
    const fill = sessionFill(SEED_ORDERS);
    expect(fill[0].session.kind).toBe("workshop");
    for (const f of fill) expect(f.taken).toBeLessThanOrEqual(f.capacity);
  });

  it("puts every non-exhibitor into one credit band", () => {
    const n = creditBands(attendees).reduce((s, b) => s + b.attendees, 0);
    expect(n).toBe(attendees.filter((a) => a.ticketTypeId !== "booth").length);
  });

  it("earns credits only for days checked in", () => {
    const a = attendees.find((x) => x.ticketTypeId === "full" && x.sessionIds.length > 2)!;
    expect(creditsEarned(a, buildState([]))).toBe(0);
    const s = buildState([{ ticketCode: a.ticketCode, day: "thu", action: "in", at: "2027-04-22T14:40:00Z", station: "Lobby desk 1" }]);
    const thu = creditsEarned(a, s);
    expect(thu).toBeGreaterThanOrEqual(1.5);
    const all = buildState(["thu", "fri", "sat"].map((d) => ({ ticketCode: a.ticketCode, day: d as "thu", action: "in" as const, at: "2027-04-22T14:40:00Z", station: "x" })));
    expect(creditsEarned(a, all)).toBeGreaterThan(thu);
  });
});

describe("CSV export", () => {
  it("quotes commas, quotes and line breaks", () => {
    expect(csvCell("Smith, Jo")).toBe('"Smith, Jo"');
    expect(csvCell('The "Lab"')).toBe('"The ""Lab"""');
    expect(csvCell("a\nb")).toBe('"a\nb"');
  });

  it("defuses spreadsheet formulas", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("@cmd")).toBe("'@cmd");
  });

  it("ends rows with CRLF", () => {
    expect(toCsv([["a", 1], ["b", 2]])).toBe("a,1\r\nb,2\r\n");
  });

  it("writes one attendee row per attendee and one order row per order", () => {
    const state = buildState([]);
    expect(attendeesCsv(SEED_ORDERS, state).trimEnd().split("\r\n")).toHaveLength(attendees.length + 1);
    expect(ordersCsv(SEED_ORDERS).trimEnd().split("\r\n")).toHaveLength(SEED_ORDERS.length + 1);
  });
});
