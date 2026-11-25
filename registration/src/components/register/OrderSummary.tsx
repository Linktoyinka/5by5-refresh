import { GROUP_RULE, TAX } from "@/data/event";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import { money } from "@/lib/format";
import { creditsFor, displayName, type DraftAttendee } from "@/lib/registration";
import type { PriceBreakdown } from "@/lib/types";

interface Props {
  attendees: DraftAttendee[];
  pricing: PriceBreakdown;
  detailed?: boolean;
  headingId?: string;
}

export function OrderSummary({ attendees, pricing, detailed = false, headingId = "summary-title" }: Props) {
  const priced = attendees.filter((a) => a.ticketTypeId);
  const groupCount = priced.filter((a) => a.ticketTypeId !== "booth").length;
  const toGroup = GROUP_RULE.minAttendees - groupCount;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className={detailed ? "text-[28px]" : "text-[24px]"}>
        Order summary
      </h2>

      {priced.length === 0 ? (
        <p className="mt-3 text-[15px] text-muted">Choose a pass to see the price.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {attendees.map((a, i) => {
              if (!a.ticketTypeId) return null;
              const line = pricing.lines.find((l) => l.attendeeId === a.id);
              const fees = a.sessionIds.map((id) => SESSION_BY_ID[id]).filter((s) => s && s.feeCents > 0);
              return (
                <li key={a.id} className="py-3 text-[15px]">
                  <div className="flex justify-between gap-4">
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">{displayName(a, i)}</span>
                      <span className="block text-sm text-muted">{TICKET_BY_ID[a.ticketTypeId].name}</span>
                    </span>
                    <span className="tabular shrink-0 text-ink">{money(line?.ticketCents ?? 0)}</span>
                  </div>
                  {fees.map((s) => (
                    <div key={s.id} className="mt-1 flex justify-between gap-4 text-sm">
                      <span>{s.code} lab fee</span>
                      <span className="tabular">{money(s.feeCents)}</span>
                    </div>
                  ))}
                  {detailed && a.ticketTypeId !== "booth" && (
                    <p className="mt-1 text-sm text-muted">
                      {a.sessionIds.length} booked {a.sessionIds.length === 1 ? "session" : "sessions"}, up to {creditsFor(a)} credits
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <dl className="tabular mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-[15px]">
            <dt>Subtotal</dt>
            <dd className="text-right">{money(pricing.subtotalCents)}</dd>
            {pricing.discountCents > 0 && (
              <>
                <dt className="text-green-ink">{pricing.discountLabel}</dt>
                <dd className="text-right text-green-ink">&minus;{money(pricing.discountCents)}</dd>
              </>
            )}
            <dt>{TAX.gstLabel}</dt>
            <dd className="text-right">{money(pricing.gstCents)}</dd>
            <dt>{TAX.pstLabel}</dt>
            <dd className="text-right">{money(pricing.pstCents)}</dd>
            <dt className="mt-2 border-t border-line pt-3 font-medium text-ink">Total (CAD)</dt>
            <dd className="mt-2 border-t border-line pt-3 text-right font-display text-[28px] font-semibold leading-none text-ink">
              {money(pricing.totalCents)}
            </dd>
          </dl>

          {toGroup > 0 && toGroup <= 2 && (
            <p className="mt-4 text-sm">
              Add {toGroup} more {toGroup === 1 ? "attendee" : "attendees"} for the group rate: {GROUP_RULE.percent}% off passes.
            </p>
          )}
          <p className="mt-4 text-sm text-muted">
            Tax rates are sample rates for this demo, not tax advice.
          </p>
        </>
      )}
    </section>
  );
}
