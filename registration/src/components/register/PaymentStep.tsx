"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { findPromo } from "@/data/promos";
import { buildOrder, type CardInput, invoiceAllowed, TEST_CARD, validateCard } from "@/lib/checkout";
import { money } from "@/lib/format";
import { priceOrder } from "@/lib/pricing";
import { type Draft, type DraftAttendee, resolvePurchaser, validateStep } from "@/lib/registration";
import { clearDraft, loadDraft, saveOrder } from "@/lib/store";
import { useAllOrders } from "@/lib/use-all-orders";
import type { TicketTypeId } from "@/lib/types";
import { Icon } from "../Icon";
import { TextField } from "./Field";
import { OrderSummary } from "./OrderSummary";

const EMPTY_CARD: CardInput = { name: "", number: "", expiry: "", cvc: "" };

function formatCardNumber(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}
function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function PaymentStep() {
  const router = useRouter();
  const orders = useAllOrders();
  const [draft, setDraft] = useState<Draft | null | undefined>(undefined);
  const [method, setMethod] = useState<"demo-card" | "invoice">("demo-card");
  const [card, setCard] = useState<CardInput>(EMPTY_CARD);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<"idle" | "processing" | "blocked">("idle");
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(loadDraft());
  }, []);

  const pricing = useMemo(() => {
    if (!draft) return null;
    const priced = draft.attendees.filter((a) => a.ticketTypeId) as Array<DraftAttendee & { ticketTypeId: TicketTypeId }>;
    return priceOrder(priced, draft.promoCode ? (findPromo(draft.promoCode) ?? null) : null);
  }, [draft]);

  if (draft === undefined) return <p className="py-10 text-muted">Loading your order&hellip;</p>;

  if (draft === null || !pricing) {
    return (
      <div className="max-w-xl py-6">
        <h1 className="text-[38px] sm:text-[46px]">Nothing to pay for yet</h1>
        <p className="mt-3">There is no registration in progress on this device. Start one, and it will be saved here as you go.</p>
        <Link href="/register" className="btn btn-primary mt-6">
          Start registration
        </Link>
      </div>
    );
  }

  const cardErrors = method === "demo-card" && submitted ? validateCard(card, new Date()) : {};
  const errorList = Object.entries(cardErrors);
  const purchaser = resolvePurchaser(draft);
  const canInvoice = invoiceAllowed(draft);

  function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSubmitted(true);
    if (method === "demo-card" && Object.keys(validateCard(card, new Date())).length) {
      window.setTimeout(() => errorRef.current?.focus(), 30);
      return;
    }
    // Seats may have gone while the buyer was on this page: check again before taking the order.
    if (Object.keys(validateStep(2, draft, orders)).length) {
      setStatus("blocked");
      return;
    }
    setStatus("processing");
    window.setTimeout(() => {
      const order = buildOrder(draft, orders, method === "invoice" ? { method } : { method, card });
      if (!saveOrder(order)) {
        setStatus("idle");
        return;
      }
      clearDraft();
      router.push(`/register/confirmation?ref=${encodeURIComponent(order.reference)}`);
    }, 1100);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-14">
      <div className="min-w-0">
        <Link href="/register" className="inline-flex min-h-11 items-center text-[15px] font-medium text-green-ink underline underline-offset-4">
          Back to review
        </Link>
        <h1 className="mt-2 text-[38px] sm:text-[46px]">Payment</h1>
        <p className="mt-2 max-w-2xl">
          Receipt to {purchaser.name || "the purchaser"}
          {purchaser.email ? ` at ${purchaser.email}` : ""}.
        </p>

        <div className="mt-6 flex gap-3 rounded-[var(--radius-panel)] border-2 border-dashed border-amber bg-amber-soft px-4 py-3 text-[15px] text-ink">
          <Icon name="lock" size={20} className="mt-0.5 shrink-0 text-amber" />
          <p>
            <strong className="font-medium">Demo payment.</strong> Nothing is charged and card details never leave this
            page. In a live event this step hands off to the organizer&apos;s payment processor.
          </p>
        </div>

        {status === "blocked" && (
          <div role="alert" className="mt-6 rounded-[var(--radius-panel)] border-2 border-red bg-red-soft px-5 py-4">
            <p className="font-medium text-ink">Some seats filled up while you were checking out.</p>
            <Link href="/register" className="mt-1 inline-block text-red underline underline-offset-2">
              Go back and choose again
            </Link>
          </div>
        )}

        {errorList.length > 0 && (
          <div ref={errorRef} tabIndex={-1} role="alert" className="mt-6 rounded-[var(--radius-panel)] border-2 border-red bg-red-soft px-5 py-4">
            <h2 className="font-sans text-lg font-medium text-ink">Check the card details</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorList.map(([id, msg]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-red underline underline-offset-2">
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={pay} noValidate className="mt-8">
          <fieldset>
            <legend className="field-label">How would you like to pay?</legend>
            <div className="divide-y divide-line rounded-[var(--radius-panel)] border border-line">
              <label className={`flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 ${method === "demo-card" ? "bg-green-soft" : "hover:bg-band"}`}>
                <input type="radio" className="radio" name="method" checked={method === "demo-card"} onChange={() => setMethod("demo-card")} />
                <span>
                  <span className="block font-medium text-ink">Credit card (demo)</span>
                  <span className="block text-sm text-muted">Paid now, tickets straight away</span>
                </span>
              </label>
              <label
                className={`flex min-h-14 items-center gap-3 px-4 py-3 ${
                  !canInvoice ? "cursor-not-allowed" : method === "invoice" ? "cursor-pointer bg-green-soft" : "cursor-pointer hover:bg-band"
                }`}
              >
                <input type="radio" className="radio" name="method" checked={method === "invoice"} disabled={!canInvoice} onChange={() => setMethod("invoice")} />
                <span className={canInvoice ? "" : "opacity-60"}>
                  <span className="block font-medium text-ink">Invoice my organization</span>
                  <span className="block text-sm text-muted">
                    {canInvoice ? "Net 30. Tickets are issued now." : "For groups of 3 or more, and exhibitors"}
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {method === "demo-card" && (
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px]">
                  Use the test card <span className="tabular font-medium text-ink">4242 4242 4242 4242</span>, any future expiry and any 3 digits.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setCard({ name: purchaser.name, number: formatCardNumber(TEST_CARD), expiry: "08/29", cvc: "123" })}
                >
                  Fill test card
                </button>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <TextField className="sm:col-span-2" id="card-name" label="Name on card" required autoComplete="off" value={card.name} onChange={(v) => setCard({ ...card, name: v })} error={cardErrors["card-name"]} />
                <TextField
                  className="sm:col-span-2" id="card-number" label="Card number" required inputMode="numeric" autoComplete="off"
                  value={card.number} onChange={(v) => setCard({ ...card, number: formatCardNumber(v) })} error={cardErrors["card-number"]}
                  placeholder="4242 4242 4242 4242"
                />
                <TextField id="card-expiry" label="Expiry (MM/YY)" required inputMode="numeric" autoComplete="off" value={card.expiry} onChange={(v) => setCard({ ...card, expiry: formatExpiry(v) })} error={cardErrors["card-expiry"]} placeholder="08/29" />
                <TextField id="card-cvc" label="Security code" required inputMode="numeric" autoComplete="off" value={card.cvc} onChange={(v) => setCard({ ...card, cvc: v.replace(/\D/g, "").slice(0, 4) })} error={cardErrors["card-cvc"]} placeholder="123" />
              </div>
            </div>
          )}

          <div className="mt-10 border-t border-line pt-6">
            <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === "processing"} aria-describedby="pay-status">
              {status === "processing" ? "Processing" : method === "invoice" ? `Confirm and invoice ${money(pricing.totalCents)}` : `Pay ${money(pricing.totalCents)} (demo)`}
            </button>
            <p id="pay-status" role="status" className="mt-3 text-[15px] text-muted">
              {status === "processing" ? "Confirming your registration and issuing tickets." : ""}
            </p>
          </div>
        </form>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Order summary">
        <div className="rounded-[var(--radius-panel)] bg-band p-5 sm:p-6">
          <OrderSummary attendees={draft.attendees} pricing={pricing} />
        </div>
      </aside>
    </div>
  );
}
