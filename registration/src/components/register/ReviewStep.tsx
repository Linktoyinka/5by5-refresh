"use client";

import { useState } from "react";
import { DEMO_NOW, EVENT } from "@/data/event";
import { findPromo } from "@/data/promos";
import { TICKET_BY_ID } from "@/data/tickets";
import { promoUses } from "@/lib/capacity";
import { checkPromo } from "@/lib/pricing";
import { displayName, type Draft, type Errors } from "@/lib/registration";
import type { Order, PriceBreakdown, Purchaser, TicketTypeId } from "@/lib/types";
import { TextField } from "./Field";

interface Props {
  draft: Draft;
  orders: Order[];
  errors: Errors;
  pricing: PriceBreakdown;
  onPurchaser: (patch: Partial<Purchaser>) => void;
  onPurchaserIsFirst: (v: boolean) => void;
  onPromo: (code: string | null) => void;
  onEdit: (step: number) => void;
}

export function ReviewStep({ draft, orders, errors, pricing, onPurchaser, onPurchaserIsFirst, onPromo, onEdit }: Props) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const ticketIds = draft.attendees.map((a) => a.ticketTypeId).filter(Boolean) as TicketTypeId[];
  const applied = draft.promoCode ? findPromo(draft.promoCode) : undefined;
  const promoLost = applied && !pricing.discountLabel?.startsWith("Promo");
  const first = draft.attendees[0];

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const found = findPromo(code);
    const result = checkPromo(code, ticketIds, found ? promoUses(orders, found.code) : 0, DEMO_NOW);
    if (result.ok) {
      onPromo(result.promo.code);
      setMessage({ ok: true, text: `${result.promo.code} applied: ${result.promo.label}.` });
      setCode("");
    } else {
      setMessage({ ok: false, text: result.reason });
    }
  }

  return (
    <div className="grid gap-10">
      <section aria-labelledby="who-title">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="who-title" className="text-[28px]">
            Attendees
          </h2>
          <button type="button" className="min-h-11 font-medium text-green-ink underline underline-offset-4" onClick={() => onEdit(0)}>
            Edit<span className="sr-only"> attendees</span>
          </button>
        </div>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {draft.attendees.map((a, i) => (
            <li key={a.id} className="grid gap-x-6 py-3 text-[15px] sm:grid-cols-[1fr_1fr]">
              <span>
                <span className="block font-medium text-ink">{displayName(a, i)}</span>
                <span className="block break-all text-muted">{a.email}</span>
              </span>
              <span>
                <span className="block">{a.ticketTypeId ? TICKET_BY_ID[a.ticketTypeId].name : "No pass chosen"}</span>
                <span className="block text-muted">
                  {a.day ? EVENT.days.find((d) => d.id === a.day)?.label : a.organization}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="payer-title">
        <h2 id="payer-title" className="text-[28px]">
          Who&apos;s paying
        </h2>
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" className="checkbox" checked={draft.purchaserIsFirst} onChange={(e) => onPurchaserIsFirst(e.target.checked)} />
          <span>
            {displayName(first, 0)} is paying{first.email ? `, receipt to ${first.email}` : ""}
          </span>
        </label>
        {!draft.purchaserIsFirst && (
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <TextField id="purchaser-name" label="Name" required autoComplete="name" value={draft.purchaser.name} onChange={(v) => onPurchaser({ name: v })} error={errors["purchaser-name"]} />
            <TextField id="purchaser-email" label="Receipt email" type="email" required autoComplete="email" value={draft.purchaser.email} onChange={(v) => onPurchaser({ email: v })} error={errors["purchaser-email"]} />
            <TextField id="purchaser-organization" label="Organization" autoComplete="organization" value={draft.purchaser.organization} onChange={(v) => onPurchaser({ organization: v })} />
            <TextField id="purchaser-phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel" value={draft.purchaser.phone} onChange={(v) => onPurchaser({ phone: v })} error={errors["purchaser-phone"]} placeholder="306-555-0142" />
          </div>
        )}
      </section>

      <section aria-labelledby="promo-title">
        <h2 id="promo-title" className="text-[28px]">
          Promo code
        </h2>
        {applied ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              <span className="tabular font-medium text-ink">{applied.code}</span> {applied.label}
            </p>
            <button
              type="button"
              className="min-h-11 font-medium text-red underline underline-offset-4"
              onClick={() => {
                onPromo(null);
                setMessage({ ok: true, text: `${applied.code} removed.` });
              }}
            >
              Remove code
            </button>
          </div>
        ) : (
          <form onSubmit={apply} className="mt-3 flex max-w-md gap-2" noValidate>
            <label htmlFor="promo" className="sr-only">
              Promo code
            </label>
            <input
              id="promo"
              className="input tabular uppercase"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-describedby="promo-status"
              aria-invalid={message && !message.ok ? true : undefined}
              placeholder="MEMBER27"
            />
            <button type="submit" className="btn btn-primary shrink-0">
              Apply
            </button>
          </form>
        )}
        <p id="promo-status" role="status" className={message && !message.ok ? "mt-2 text-[15px] text-red" : "sr-only"}>
          {message?.text}
        </p>
        {promoLost && (
          <p className="mt-1 text-[15px]">
            Your group rate saves more than {applied.code}, so the group rate is used. They don&apos;t combine.
          </p>
        )}
      </section>
    </div>
  );
}
