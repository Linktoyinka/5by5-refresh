import { describe, expect, it } from "vitest";
import { DEMO_NOW } from "@/data/event";
import { findPromo, normaliseCode } from "@/data/promos";
import { seatCount, sessionSeats, ticketSeats } from "./capacity";
import { checkPromo, type PricedAttendee, priceOrder, promoDiscountFor, sessionFees } from "./pricing";
import type { TicketTypeId } from "./types";

let n = 0;
const person = (ticketTypeId: TicketTypeId, sessionIds: string[] = []): PricedAttendee => ({
  id: `p${++n}`, ticketTypeId, sessionIds, firstName: "Test", lastName: `Person ${n}`,
});
const promo = (code: string) => findPromo(code)!;

describe("pricing and tax", () => {
  it("prices one full pass with GST and PST on the pre-tax amount", () => {
    const p = priceOrder([person("full")], null);
    expect(p.subtotalCents).toBe(59500);
    expect(p.gstCents).toBe(2975);
    expect(p.pstCents).toBe(3570);
    expect(p.totalCents).toBe(66045);
  });

  it("adds workshop lab fees to the taxable amount", () => {
    const p = priceOrder([person("full", ["w101", "w106"])], null);
    expect(sessionFees(["w101", "w106"])).toBe(10500);
    expect(p.lines[0].feesCents).toBe(10500);
    expect(p.taxableCents).toBe(70000);
    expect(p.totalCents).toBe(77700);
  });

  it("rounds each tax to the nearest cent", () => {
    // $245 virtual less 20% = $196: GST 9.80, PST 11.76
    const p = priceOrder([person("virtual")], promo("STREAM20"));
    expect(p.taxableCents).toBe(19600);
    expect(p.gstCents).toBe(980);
    expect(p.pstCents).toBe(1176);
  });

  it("charges nothing for a speaker pass, and no tax on zero", () => {
    const p = priceOrder([person("full")], promo("SPEAKER"));
    expect(p.totalCents).toBe(0);
  });
});

describe("promo codes", () => {
  it("matches codes without regard to case or spaces", () => {
    expect(normaliseCode(" member 27 ")).toBe("MEMBER27");
    expect(findPromo("member27")?.code).toBe("MEMBER27");
  });

  it("only discounts the passes a code applies to, and never lab fees", () => {
    const p = priceOrder([person("full", ["w101"]), person("virtual")], promo("MEMBER27"));
    expect(p.lines[0].discountCents).toBe(8925);
    expect(p.lines[1].discountCents).toBe(0);
    expect(p.discountLabel).toMatch(/MEMBER27/);
  });

  it("caps a fixed discount at the ticket price", () => {
    expect(promoDiscountFor(promo("NORTH75"), "full")).toBe(7500);
    expect(promoDiscountFor({ ...promo("NORTH75"), value: 99999 }, "full")).toBe(59500);
  });

  it("explains each reason a code is refused", () => {
    expect(checkPromo("", ["full"], 0, DEMO_NOW)).toMatchObject({ ok: false, reason: "Enter a promo code." });
    expect(checkPromo("NOPE", ["full"], 0, DEMO_NOW)).toMatchObject({ ok: false, reason: expect.stringMatching(/not a valid code/) });
    expect(checkPromo("fallsummit", ["full"], 0, DEMO_NOW)).toMatchObject({ ok: false, reason: expect.stringMatching(/expired/) });
    expect(checkPromo("SPEAKER", ["full"], 18, DEMO_NOW)).toMatchObject({ ok: false, reason: expect.stringMatching(/fully used/) });
    expect(checkPromo("EXPO10", ["full"], 0, DEMO_NOW)).toMatchObject({ ok: false, reason: expect.stringMatching(/only applies to exhibitor booth/) });
    expect(checkPromo("expo10", ["booth"], 3, DEMO_NOW)).toMatchObject({ ok: true });
  });
});

describe("group registration", () => {
  it("gives 10% off passes at five attendees, not four", () => {
    const four = priceOrder([1, 2, 3, 4].map(() => person("full")), null);
    expect(four.discountCents).toBe(0);
    const five = priceOrder([1, 2, 3, 4, 5].map(() => person("full")), null);
    expect(five.discountCents).toBe(5 * 5950);
    expect(five.discountLabel).toMatch(/Group rate/);
  });

  it("doesn't count exhibitor booths toward the group or discount them", () => {
    const p = priceOrder([person("full"), person("full"), person("full"), person("full"), person("booth")], null);
    expect(p.discountCents).toBe(0);
  });

  it("uses whichever saves more, the group rate or a promo, never both", () => {
    // MEMBER27 (15%) beats the group rate (10%) on full passes
    const members = priceOrder([1, 2, 3, 4, 5].map(() => person("full")), promo("MEMBER27"));
    expect(members.discountCents).toBe(5 * 8925);
    expect(members.discountLabel).toMatch(/MEMBER27/);
    // EXPO10 on one booth ($145) saves less than the group rate on five full passes ($297.50)
    const mixed = priceOrder([...[1, 2, 3, 4, 5].map(() => person("full")), person("booth")], promo("EXPO10"));
    expect(mixed.discountLabel).toMatch(/Group rate/);
    expect(mixed.discountCents).toBe(5 * 5950);
    // ...but beats it against five virtual passes ($122.50)
    const small = priceOrder([...[1, 2, 3, 4, 5].map(() => person("virtual")), person("booth")], promo("EXPO10"));
    expect(small.discountLabel).toMatch(/EXPO10/);
    expect(small.discountCents).toBe(14500);
  });
});

describe("capacity", () => {
  it("marks seats open, low and full", () => {
    expect(seatCount(100, 50).status).toBe("open");
    expect(seatCount(100, 90).status).toBe("low");
    expect(seatCount(24, 20).status).toBe("low");
    expect(seatCount(24, 24)).toMatchObject({ remaining: 0, status: "full" });
    expect(seatCount(24, 30).remaining).toBe(0);
  });

  it("counts sold passes and in-person session seats from orders", () => {
    const order = { attendees: [{ ticketTypeId: "full", sessionIds: ["w101"] }, { ticketTypeId: "virtual", sessionIds: ["s103"] }] };
    const orders = [order] as never;
    expect(ticketSeats(orders, "full").taken).toBe(1);
    expect(sessionSeats(orders, "w101")?.taken).toBe(1);
    expect(sessionSeats(orders, "s103")?.taken).toBe(0);
    expect(sessionSeats(orders, "p1")).toBeNull();
  });
});
