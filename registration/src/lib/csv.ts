import { EVENT } from "@/data/event";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import { creditsEarned } from "@/lib/analytics";
import { type ArrivalState, arrival } from "@/lib/checkin";
import { creditsFor } from "@/lib/registration";
import type { Order } from "@/lib/types";

/**
 * RFC 4180 CSV: fields with commas, quotes or line breaks are quoted, quotes
 * are doubled, rows end in CRLF. A leading =, +, - or @ is prefixed with an
 * apostrophe so a spreadsheet never runs a typed value as a formula.
 */
export function csvCell(value: string | number | null | undefined): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: Array<Array<string | number | null | undefined>>): string {
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const dollars = (cents: number) => (cents / 100).toFixed(2);

/** One row per attendee: the list a registrar or credit reviewer works from. */
export function attendeesCsv(orders: Order[], state: Map<string, ArrivalState>): string {
  const header = [
    "Order", "Registered", "Ticket code", "First name", "Last name", "Email", "Organization", "Profession",
    "Licence number", "Student ID", "Pass", "Day", "Sessions", "Lab fees", "Credits booked", "Credits earned",
    ...EVENT.days.map((d) => `Checked in ${d.short}`), "Dietary", "Access needs", "Second booth badge", "Promo code", "Payment",
  ];
  const rows = orders.flatMap((o) =>
    o.attendees.map((a) => {
      const line = o.pricing.lines.find((l) => l.attendeeId === a.id);
      return [
        o.reference,
        o.createdAt,
        a.ticketCode,
        a.firstName,
        a.lastName,
        a.email,
        a.organization,
        a.profession,
        a.licenceNumber,
        a.studentId,
        TICKET_BY_ID[a.ticketTypeId].name,
        a.day ? EVENT.days.find((d) => d.id === a.day)?.short : "",
        a.sessionIds.map((id) => SESSION_BY_ID[id]?.code).join(" "),
        dollars(line?.feesCents ?? 0),
        creditsFor(a),
        creditsEarned(a, state),
        ...EVENT.days.map((d) => {
          const st = arrival(state, a.ticketCode, d.id);
          return st.checkedIn ? (st.at ?? "yes") : "";
        }),
        a.dietary,
        a.accessibility,
        a.boothStaff,
        o.promoCode ?? "",
        o.payment.status,
      ];
    }),
  );
  return toCsv([header, ...rows]);
}

/** One row per order, for reconciling payments and tax. */
export function ordersCsv(orders: Order[]): string {
  const header = [
    "Order", "Registered", "Purchaser", "Email", "Phone", "Organization", "Attendees", "Subtotal", "Discount",
    "Discount reason", "Taxable", "GST (sample 5%)", "SK PST (sample 6%)", "Total", "Payment", "Card last 4", "Source",
  ];
  const rows = orders.map((o) => [
    o.reference,
    o.createdAt,
    o.purchaser.name,
    o.purchaser.email,
    o.purchaser.phone,
    o.purchaser.organization,
    o.attendees.length,
    dollars(o.pricing.subtotalCents),
    dollars(o.pricing.discountCents),
    o.pricing.discountLabel ?? "",
    dollars(o.pricing.taxableCents),
    dollars(o.pricing.gstCents),
    dollars(o.pricing.pstCents),
    dollars(o.pricing.totalCents),
    o.payment.status,
    o.payment.last4 ?? "",
    o.source === "seed" ? "sample" : "this device",
  ]);
  return toCsv([header, ...rows]);
}
