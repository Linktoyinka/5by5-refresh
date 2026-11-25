"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { findPromo } from "@/data/promos";
import { TICKET_BY_ID } from "@/data/tickets";
import { clock } from "@/lib/format";
import { priceOrder } from "@/lib/pricing";
import {
  creditsFor, displayName, type Draft, type DraftAttendee, emptyDraft, MAX_ATTENDEES, newAttendee, pruneSessions, STEPS,
  validateStep,
} from "@/lib/registration";
import { clearDraft, loadDraft, saveDraft } from "@/lib/store";
import { useAllOrders } from "@/lib/use-all-orders";
import type { Purchaser, TicketTypeId } from "@/lib/types";
import { Icon } from "../Icon";
import { AttendeeForm } from "./AttendeeForm";
import { OrderSummary } from "./OrderSummary";
import { ReviewStep } from "./ReviewStep";
import { SessionPicker } from "./SessionPicker";

/** "10:35 pm", matching the times in the programme. */
const timeFmt = {
  format(d: Date) {
    return clock(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  },
};

export function RegisterFlow() {
  const router = useRouter();
  const orders = useAllOrders();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [restored, setRestored] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Load saved progress, or start fresh with the pass picked on the event page.
  useEffect(() => {
    const saved = loadDraft();
    const pass = new URLSearchParams(window.location.search).get("pass") as TicketTypeId | null;
    if (saved) {
      setRestored(saved.updatedAt);
      setDraft(saved.step > 2 ? { ...saved, step: 2 } : saved);
    } else {
      const d = emptyDraft();
      if (pass && TICKET_BY_ID[pass]) d.attendees[0].ticketTypeId = pass;
      setDraft(d);
    }
  }, []);

  // Save progress on this device a moment after each change.
  useEffect(() => {
    if (!draft) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = window.setTimeout(() => {
      const stamped = { ...draft, updatedAt: new Date().toISOString() };
      const ok = saveDraft(stamped);
      setSaveFailed(!ok);
      if (ok) setSavedAt(stamped.updatedAt);
    }, 400);
    return () => window.clearTimeout(t);
  }, [draft]);

  const pricing = useMemo(() => {
    if (!draft) return null;
    const priced = draft.attendees.filter((a) => a.ticketTypeId) as Array<DraftAttendee & { ticketTypeId: TicketTypeId }>;
    return priceOrder(priced, draft.promoCode ? (findPromo(draft.promoCode) ?? null) : null);
  }, [draft]);

  const errors = useMemo(
    () => (draft && showErrors ? validateStep(draft.step, draft, orders) : {}),
    [draft, showErrors, orders],
  );
  const errorList = Object.entries(errors);

  if (!draft || !pricing) {
    return <p className="py-10 text-muted" aria-live="polite">Loading your registration&hellip;</p>;
  }

  const step = draft.step;

  function update(fn: (d: Draft) => Draft) {
    setDraft((d) => (d ? fn(d) : d));
  }

  function updateAttendee(id: string, patch: Partial<DraftAttendee>) {
    update((d) => {
      const attendees = d.attendees.map((a) => (a.id === id ? pruneSessions({ ...a, ...patch }) : a));
      // A code that no longer matches any pass is dropped rather than left silently doing nothing.
      const promo = d.promoCode ? findPromo(d.promoCode) : undefined;
      const keep = promo && attendees.some((a) => a.ticketTypeId && promo.appliesTo.includes(a.ticketTypeId));
      return { ...d, attendees, promoCode: keep ? d.promoCode : null };
    });
  }

  function addAttendee() {
    update((d) => {
      const prev = d.attendees[d.attendees.length - 1];
      const next = newAttendee({
        organization: prev.ticketTypeId === "student" ? "" : prev.organization,
        ticketTypeId: prev.ticketTypeId === "booth" ? null : prev.ticketTypeId,
        day: prev.day,
      });
      return { ...d, attendees: [...d.attendees, next] };
    });
    window.setTimeout(() => {
      const blocks = document.querySelectorAll<HTMLElement>("[data-attendee]");
      const last = blocks[blocks.length - 1];
      last?.scrollIntoView({ block: "start" });
      last?.querySelector<HTMLInputElement>("input[id$='-firstName']")?.focus({ preventScroll: true });
    }, 50);
  }

  function goTo(next: number) {
    setShowErrors(false);
    update((d) => ({ ...d, step: next }));
    window.scrollTo({ top: 0 });
    window.setTimeout(() => headingRef.current?.focus(), 30);
  }

  function next() {
    const found = validateStep(step, draft!, orders);
    if (Object.keys(found).length) {
      setShowErrors(true);
      if (step === 1) {
        const firstKey = Object.keys(found)[0];
        const owner = draft!.attendees.find((x) => firstKey.startsWith(`${x.id}-`));
        if (owner) setActiveId(owner.id);
      }
      window.setTimeout(() => summaryRef.current?.focus(), 30);
      return;
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1);
    } else {
      saveDraft({ ...draft!, step: 3, updatedAt: new Date().toISOString() });
      router.push("/register/payment");
    }
  }

  function startOver() {
    clearDraft();
    firstRender.current = true;
    setDraft(emptyDraft());
    setRestored(null);
    setSavedAt(null);
    setConfirmReset(false);
    setShowErrors(false);
  }

  const groupCount = draft.attendees.filter((a) => a.ticketTypeId !== "booth").length;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-14">
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <nav aria-label="Registration steps">
          <ol className="flex border-b border-line">
            {STEPS.map((label, i) => {
              const done = i < step;
              const current = i === step;
              return (
                <li key={label} className="flex-1">
                  {done ? (
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      className="-mb-px flex min-h-12 w-full items-center gap-2 border-b-[3px] border-green-ink/40 text-left font-medium text-ink hover:border-green-ink"
                    >
                      <Icon name="check" size={16} className="text-green-ink" />
                      {label}
                      <span className="sr-only">, completed, go back</span>
                    </button>
                  ) : (
                    <span
                      aria-current={current ? "step" : undefined}
                      className={`-mb-px flex min-h-12 items-center gap-2 border-b-[3px] font-medium ${
                        current ? "border-green text-ink" : "border-transparent text-muted"
                      }`}
                    >
                      <span className="tabular">{i + 1}.</span> {label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h1 ref={headingRef} tabIndex={-1} className="text-[38px] sm:text-[46px]">
            {step === 0 ? "Who's coming" : step === 1 ? "Sessions and credits" : "Review your order"}
          </h1>
          <p className="text-sm text-muted" role="status">
            {saveFailed
              ? "This browser is not saving progress."
              : savedAt
                ? `Saved on this device at ${timeFmt.format(new Date(savedAt))}`
                : ""}
          </p>
        </div>
        <p className="mt-2 max-w-2xl">
          {step === 0 &&
            "Add everyone from your clinic in one order. Each person gets their own QR ticket, and five or more get the group rate."}
          {step === 1 &&
            "Pick one session or workshop for each time. Hands-on workshops have few seats, and seats are held when you pay."}
          {step === 2 && "Check the details, add a promo code if you have one, then go on to payment."}
        </p>

        {restored && step === 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-panel)] bg-band px-4 py-3 text-[15px]">
            <p className="flex-1">
              We restored your registration from {restored ? timeFmt.format(new Date(restored)) : "earlier"}.
            </p>
            <button type="button" className="min-h-11 font-medium text-green-ink underline underline-offset-4" onClick={() => setRestored(null)}>
              Got it
            </button>
          </div>
        )}

        {showErrors && errorList.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby="error-summary-title"
            className="mt-6 rounded-[var(--radius-panel)] border-2 border-red bg-red-soft px-5 py-4"
          >
            <h2 id="error-summary-title" className="font-sans text-lg font-medium text-ink">
              {errorList.length === 1 ? "One thing to fix before you continue" : `${errorList.length} things to fix before you continue`}
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorList.map(([id, message]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="text-red underline underline-offset-2"
                    onClick={(e) => {
                      e.preventDefault();
                      const owner = draft.attendees.find((x) => id.startsWith(`${x.id}-`));
                      if (step === 1 && owner && owner.id !== activeId) {
                        setActiveId(owner.id);
                        window.setTimeout(() => {
                          const el = document.getElementById(id);
                          el?.scrollIntoView({ block: "center" });
                          el?.querySelector<HTMLElement>("input:not([disabled])")?.focus();
                        }, 50);
                        return;
                      }
                      const el = document.getElementById(id);
                      el?.scrollIntoView({ block: "center" });
                      (el?.matches("input,select") ? el : el?.querySelector<HTMLElement>("input:not([disabled])") ?? el)?.focus();
                    }}
                  >
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8">
          {step === 0 && (
            <div className="grid gap-8">
              {draft.attendees.map((a, i) => (
                <div key={a.id} data-attendee>
                  <AttendeeForm
                    attendee={a}
                    index={i}
                    draft={draft}
                    orders={orders}
                    errors={errors}
                    canRemove={draft.attendees.length > 1}
                    onChange={(patch) => updateAttendee(a.id, patch)}
                    onRemove={() => update((d) => ({ ...d, attendees: d.attendees.filter((x) => x.id !== a.id) }))}
                  />
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-6">
                <button type="button" className="btn btn-ghost" onClick={addAttendee} disabled={draft.attendees.length >= MAX_ATTENDEES}>
                  <Icon name="users" />
                  Add another attendee
                </button>
                <p className="text-[15px] text-muted">
                  {draft.attendees.length >= MAX_ATTENDEES
                    ? `Orders take up to ${MAX_ATTENDEES} people. Start a second order for more.`
                    : groupCount >= 5
                      ? "Group rate unlocked: 10% off passes."
                      : `${groupCount} of 5 for the group rate.`}
                </p>
              </div>
            </div>
          )}

          {step === 1 && (() => {
            const i = Math.max(0, draft.attendees.findIndex((x) => x.id === activeId));
            const a = draft.attendees[i];
            const source = draft.attendees
              .slice(0, i)
              .map((o, j) => ({ o, j }))
              .find(({ o }) => o.ticketTypeId === a.ticketTypeId && o.day === a.day && o.sessionIds.length > 0);
            const nextUp = draft.attendees[i + 1];
            return (
              <div>
                {draft.attendees.length > 1 && (
                  <div className="mb-8">
                    <p id="choosing-for" className="field-label">
                      Choosing for
                    </p>
                    <ul aria-labelledby="choosing-for" className="flex flex-wrap gap-2">
                      {draft.attendees.map((x, j) => {
                        const current = x.id === a.id;
                        const hasError = Object.keys(errors).some((k) => k.startsWith(`${x.id}-`));
                        return (
                          <li key={x.id}>
                            <button
                              type="button"
                              aria-current={current ? "true" : undefined}
                              onClick={() => setActiveId(x.id)}
                              className={`min-h-11 rounded-[var(--radius-btn)] border px-3 py-1.5 text-left text-[15px] leading-tight ${
                                current ? "border-navy bg-navy text-white" : hasError ? "border-red text-red" : "border-line-strong text-ink hover:border-navy"
                              }`}
                            >
                              <span className="block font-medium">{displayName(x, j)}</span>
                              <span className={`tabular block text-[13px] ${current ? "text-white/75" : "text-muted"}`}>
                                {hasError ? "Needs a change" : `${creditsFor(x)} credits`}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <SessionPicker
                  key={a.id}
                  attendee={a}
                  index={i}
                  draft={draft}
                  orders={orders}
                  errors={errors}
                  copyFrom={source && a.ticketTypeId !== "booth" ? { id: source.o.id, name: displayName(source.o, source.j) } : null}
                  onChange={(sessionIds) => updateAttendee(a.id, { sessionIds })}
                  onCopy={() => source && updateAttendee(a.id, { sessionIds: [...source.o.sessionIds] })}
                />
                {nextUp && (
                  <button
                    type="button"
                    className="btn btn-ghost mt-8"
                    onClick={() => {
                      setActiveId(nextUp.id);
                      window.setTimeout(() => document.getElementById(`${nextUp.id}-sessions`)?.scrollIntoView({ block: "start" }), 30);
                    }}
                  >
                    Next: {displayName(nextUp, i + 1)}
                  </button>
                )}
              </div>
            );
          })()}

          {step === 2 && (
            <ReviewStep
              draft={draft}
              orders={orders}
              errors={errors}
              pricing={pricing}
              onPurchaser={(patch: Partial<Purchaser>) => update((d) => ({ ...d, purchaser: { ...d.purchaser, ...patch } }))}
              onPurchaserIsFirst={(v) => update((d) => ({ ...d, purchaserIsFirst: v }))}
              onPromo={(code) => update((d) => ({ ...d, promoCode: code }))}
              onEdit={goTo}
            />
          )}
        </div>

      </div>

      <aside className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" aria-label="Order summary">
        <div className="rounded-[var(--radius-panel)] bg-band p-5 sm:p-6">
          <OrderSummary attendees={draft.attendees} pricing={pricing} detailed={step === 2} />
        </div>
      </aside>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6 lg:col-start-1 lg:row-start-2">
          {step > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => goTo(step - 1)}>
              Back
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={next}>
            {step === 0 ? "Continue to sessions" : step === 1 ? "Continue to review" : "Continue to payment"}
            <Icon name="arrow" />
          </button>
          <div className="ml-auto">
            {confirmReset ? (
              <span className="flex flex-wrap items-center gap-3 text-[15px]">
                Clear every attendee?
                <button type="button" className="min-h-11 font-medium text-red underline underline-offset-4" onClick={startOver}>
                  Yes, start over
                </button>
                <button type="button" className="min-h-11 font-medium underline underline-offset-4" onClick={() => setConfirmReset(false)}>
                  Keep
                </button>
              </span>
            ) : (
              <button type="button" className="min-h-11 text-[15px] text-muted underline underline-offset-4 hover:text-ink" onClick={() => setConfirmReset(true)}>
                Start over
              </button>
            )}
          </div>
        </div>
    </div>
  );
}
