import type { PromoCode } from "@/lib/types";

/** Sample promo codes. Codes are matched without regard to case or spaces. */
export const PROMOS: PromoCode[] = [
  {
    code: "MEMBER27",
    label: "Member rate, 15% off in-person passes",
    kind: "percent",
    value: 15,
    appliesTo: ["full", "day"],
    maxUses: null,
    priorUses: 0,
    validUntil: null,
  },
  {
    code: "NORTH75",
    label: "Northern practice travel offset, $75 off each full pass",
    kind: "fixed",
    value: 7500,
    appliesTo: ["full"],
    maxUses: 40,
    priorUses: 6,
    validUntil: "2027-03-31T23:59:00-06:00",
  },
  {
    code: "STREAM20",
    label: "20% off the virtual pass",
    kind: "percent",
    value: 20,
    appliesTo: ["virtual"],
    maxUses: 150,
    priorUses: 31,
    validUntil: null,
  },
  {
    code: "SPEAKER",
    label: "Speaker pass, full conference at no charge",
    kind: "percent",
    value: 100,
    appliesTo: ["full"],
    maxUses: 18,
    priorUses: 2,
    validUntil: null,
  },
  {
    code: "EXPO10",
    label: "Returning exhibitor, 10% off a booth",
    kind: "percent",
    value: 10,
    appliesTo: ["booth"],
    maxUses: 12,
    priorUses: 3,
    validUntil: null,
  },
  {
    code: "FALLSUMMIT",
    label: "Fall summit attendees, $50 off any pass",
    kind: "fixed",
    value: 5000,
    appliesTo: ["full", "day", "virtual"],
    maxUses: 60,
    priorUses: 12,
    validUntil: "2026-11-15T23:59:00-06:00",
  },
];

export function normaliseCode(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}

export function findPromo(input: string): PromoCode | undefined {
  const code = normaliseCode(input);
  return PROMOS.find((p) => p.code === code);
}
