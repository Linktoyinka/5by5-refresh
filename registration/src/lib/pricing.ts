import { GROUP_RULE, TAX } from "@/data/event";
import { normaliseCode, PROMOS } from "@/data/promos";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import type { Attendee, PriceBreakdown, PriceLine, PromoCode, TicketTypeId } from "@/lib/types";

export type PricedAttendee = Pick<Attendee, "id" | "ticketTypeId" | "sessionIds" | "firstName" | "lastName">;

const pct = (cents: number, percent: number) => Math.round((cents * percent) / 100);

/** Discount a promo gives one ticket. Promo codes never touch workshop fees. */
export function promoDiscountFor(promo: PromoCode, ticketTypeId: TicketTypeId): number {
  if (!promo.appliesTo.includes(ticketTypeId)) return 0;
  const price = TICKET_BY_ID[ticketTypeId].priceCents;
  return promo.kind === "percent" ? pct(price, promo.value) : Math.min(promo.value, price);
}

/** Attendees that count toward the group rate: everyone except exhibitor booths. */
export function groupEligible(ticketTypeId: TicketTypeId): boolean {
  return ticketTypeId !== "booth";
}

export function sessionFees(sessionIds: string[]): number {
  return sessionIds.reduce((sum, id) => sum + (SESSION_BY_ID[id]?.feeCents ?? 0), 0);
}

/**
 * Prices an order. The group rate and a promo code never stack: whichever
 * saves the buyer more is applied, and the summary says which one it was.
 */
export function priceOrder(attendees: PricedAttendee[], promo: PromoCode | null): PriceBreakdown {
  const groupCount = attendees.filter((a) => groupEligible(a.ticketTypeId)).length;
  const groupApplies = groupCount >= GROUP_RULE.minAttendees;

  const promoByLine = attendees.map((a) => (promo ? promoDiscountFor(promo, a.ticketTypeId) : 0));
  const groupByLine = attendees.map((a) =>
    groupApplies && groupEligible(a.ticketTypeId) ? pct(TICKET_BY_ID[a.ticketTypeId].priceCents, GROUP_RULE.percent) : 0,
  );
  const promoTotal = promoByLine.reduce((s, n) => s + n, 0);
  const groupTotal = groupByLine.reduce((s, n) => s + n, 0);

  let chosen: number[] = attendees.map(() => 0);
  let discountLabel: string | null = null;
  if (promo && promoTotal > 0 && promoTotal >= groupTotal) {
    chosen = promoByLine;
    discountLabel = `Promo ${promo.code}: ${promo.label}`;
  } else if (groupTotal > 0) {
    chosen = groupByLine;
    discountLabel = `${GROUP_RULE.label} (${GROUP_RULE.percent}% off passes)`;
  }

  const lines: PriceLine[] = attendees.map((a, i) => ({
    attendeeId: a.id,
    label: TICKET_BY_ID[a.ticketTypeId].name,
    ticketCents: TICKET_BY_ID[a.ticketTypeId].priceCents,
    feesCents: sessionFees(a.sessionIds),
    discountCents: chosen[i],
  }));

  const subtotalCents = lines.reduce((s, l) => s + l.ticketCents + l.feesCents, 0);
  const discountCents = lines.reduce((s, l) => s + l.discountCents, 0);
  const taxableCents = subtotalCents - discountCents;
  const gstCents = Math.round(taxableCents * TAX.gstRate);
  const pstCents = Math.round(taxableCents * TAX.pstRate);

  return {
    lines,
    subtotalCents,
    discountCents,
    discountLabel,
    taxableCents,
    gstCents,
    pstCents,
    totalCents: taxableCents + gstCents + pstCents,
  };
}

export type PromoCheck =
  | { ok: true; promo: PromoCode }
  | { ok: false; reason: string };

/**
 * Checks a code before it is applied. `usedCount` is every use so far:
 * prior uses plus orders in this demo.
 */
export function checkPromo(
  input: string,
  ticketIds: TicketTypeId[],
  usedCount: number,
  now: string,
): PromoCheck {
  const code = normaliseCode(input);
  if (!code) return { ok: false, reason: "Enter a promo code." };
  const promo = PROMOS.find((p) => p.code === code);
  if (!promo) return { ok: false, reason: `${code} is not a valid code for this event.` };
  if (promo.validUntil && Date.parse(now) > Date.parse(promo.validUntil)) {
    return { ok: false, reason: `${code} expired on ${formatDate(promo.validUntil)}.` };
  }
  if (promo.maxUses !== null && usedCount >= promo.maxUses) {
    return { ok: false, reason: `${code} has been fully used (${promo.maxUses} of ${promo.maxUses}).` };
  }
  if (!ticketIds.some((t) => promo.appliesTo.includes(t))) {
    const names = promo.appliesTo.map((t) => TICKET_BY_ID[t].name.toLowerCase()).join(" or ");
    return { ok: false, reason: `${code} only applies to ${names}.` };
  }
  return { ok: true, promo };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Regina" });
}
