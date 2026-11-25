import { findPromo } from "@/data/promos";
import { randomTicketCode } from "@/lib/codes";
import { priceOrder } from "@/lib/pricing";
import { type Draft, resolvePurchaser } from "@/lib/registration";
import type { Attendee, Order, TicketTypeId } from "@/lib/types";

export const TEST_CARD = "4242424242424242";

export interface CardInput {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

export type PaymentChoice = { method: "demo-card"; card: CardInput } | { method: "invoice" };

/** Checks the demo card form. Only the published test number is accepted, so no real card can be used. */
export function validateCard(card: CardInput, now: Date): Record<string, string> {
  const errors: Record<string, string> = {};
  const digits = card.number.replace(/\D/g, "");
  if (!card.name.trim()) errors["card-name"] = "Enter the name on the card.";
  if (!digits) errors["card-number"] = "Enter the test card number.";
  else if (digits !== TEST_CARD) errors["card-number"] = "This demo only takes the test card 4242 4242 4242 4242.";
  const m = card.expiry.replace(/\s/g, "").match(/^(\d{2})\/?(\d{2})$/);
  if (!m) errors["card-expiry"] = "Enter the expiry as MM/YY.";
  else {
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    const endOfMonth = new Date(year, month, 1);
    if (month < 1 || month > 12) errors["card-expiry"] = "Enter a month from 01 to 12.";
    else if (endOfMonth <= now) errors["card-expiry"] = "That expiry date has passed.";
  }
  if (!/^\d{3,4}$/.test(card.cvc.trim())) errors["card-cvc"] = "Enter the 3 digits on the back.";
  return errors;
}

/** Invoices are for groups of three or more and exhibitors. */
export function invoiceAllowed(draft: Draft): boolean {
  return draft.attendees.length >= 3 || draft.attendees.some((a) => a.ticketTypeId === "booth");
}

export function nextReference(allOrders: Order[]): string {
  const max = allOrders.reduce((m, o) => Math.max(m, Number(o.reference.split("-")[1]) || 0), 1000);
  return `R27-${max + 1}`;
}

/** Turns a checked draft into a saved order with a unique ticket code per attendee. */
export function buildOrder(
  draft: Draft,
  allOrders: Order[],
  payment: PaymentChoice,
  now: Date = new Date(),
  random: () => number = Math.random,
): Order {
  const taken = new Set(allOrders.flatMap((o) => o.attendees.map((a) => a.ticketCode)));
  const attendees: Attendee[] = draft.attendees.map((a, i) => {
    let code = randomTicketCode(random);
    while (taken.has(code)) code = randomTicketCode(random);
    taken.add(code);
    return {
      id: `a-${now.getTime().toString(36)}-${i}`,
      ticketCode: code,
      firstName: a.firstName.trim(),
      lastName: a.lastName.trim(),
      email: a.email.trim().toLowerCase(),
      organization: a.organization.trim(),
      profession: a.ticketTypeId === "student" ? "Dental hygiene student" : a.ticketTypeId === "booth" ? "Exhibitor" : a.profession,
      city: "",
      ticketTypeId: a.ticketTypeId as TicketTypeId,
      day: a.ticketTypeId === "day" ? a.day : null,
      sessionIds: [...a.sessionIds],
      licenceNumber: a.licenceNumber.trim(),
      studentId: a.studentId.trim(),
      dietary: a.dietary.trim(),
      accessibility: a.accessibility.trim(),
      boothStaff: a.boothStaff.trim(),
    };
  });
  const promo = draft.promoCode ? (findPromo(draft.promoCode) ?? null) : null;
  const pricing = priceOrder(attendees, promo);
  const digits = payment.method === "demo-card" ? payment.card.number.replace(/\D/g, "") : "";
  return {
    id: `o-local-${now.getTime().toString(36)}`,
    reference: nextReference(allOrders),
    createdAt: now.toISOString(),
    purchaser: resolvePurchaser(draft),
    attendees,
    promoCode: promo && pricing.discountLabel?.startsWith("Promo") ? promo.code : null,
    pricing,
    payment:
      payment.method === "invoice"
        ? { method: "invoice", last4: null, status: "invoiced" }
        : { method: "demo-card", last4: digits.slice(-4), status: "paid" },
    source: "local",
  };
}
