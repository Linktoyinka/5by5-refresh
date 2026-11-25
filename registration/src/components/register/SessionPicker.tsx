"use client";

import { EVENT } from "@/data/event";
import { TICKET_BY_ID } from "@/data/tickets";
import { clock, credits, price } from "@/lib/format";
import {
  creditsFor, displayName, type Draft, type DraftAttendee, type Errors, fieldId, includedFor, sessionSeatsLeft,
  sessionsFor, timeSlots,
} from "@/lib/registration";
import type { Order } from "@/lib/types";
import { Icon } from "../Icon";

interface Props {
  attendee: DraftAttendee;
  index: number;
  draft: Draft;
  orders: Order[];
  errors: Errors;
  copyFrom: { id: string; name: string } | null;
  onChange: (sessionIds: string[]) => void;
  onCopy: () => void;
}

export function SessionPicker({ attendee: a, index, draft, orders, errors, copyFrom, onChange, onCopy }: Props) {
  const ticket = a.ticketTypeId ? TICKET_BY_ID[a.ticketTypeId] : null;
  const name = displayName(a, index);
  const inPerson = ticket?.attendance === "in-person";
  const bookable = sessionsFor(a.ticketTypeId, a.day);
  const included = includedFor(a.ticketTypeId, a.day);
  const slots = timeSlots(bookable);
  const earned = creditsFor(a);
  const capReached = earned >= EVENT.creditCap;

  return (
    <section className="border-t border-line pt-8 first:border-t-0 first:pt-0" aria-labelledby={`${a.id}-sessions`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id={`${a.id}-sessions`} className="text-[28px]">
            {name}
          </h2>
          <p className="text-[15px] text-muted">{ticket?.name}{a.day ? `, ${EVENT.days.find((d) => d.id === a.day)?.label}` : ""}</p>
        </div>
        <p className="tabular text-right" aria-live="polite">
          <span className="font-display text-[28px] font-semibold leading-none text-ink">{credits(earned)}</span>
          <span className="block text-sm text-muted">
            {capReached ? `Annual cap of ${EVENT.creditCap} reached` : `toward the ${EVENT.creditCap}-credit cap`}
          </span>
        </p>
      </div>

      {ticket?.sessionAccess === "none" ? (
        <p className="mt-4 max-w-xl">Exhibitor booths don&apos;t book sessions. Booth staff can sit in on any plenary with a free seat.</p>
      ) : (
        <>
          {included.length > 0 && (
            <p className="mt-4 max-w-2xl text-[15px]">
              <span className="font-medium text-ink">Included: </span>
              {included.map((s) => `${s.code} ${s.title}`).join("; ")}.
            </p>
          )}
          {copyFrom && (
            <button type="button" onClick={onCopy} className="btn btn-ghost mt-4">
              Same sessions as {copyFrom.name}
            </button>
          )}

          <div className="mt-6 grid gap-6">
            {slots.map((slot) => {
              const day = EVENT.days.find((d) => d.id === slot.day);
              const id = fieldId(a.id, `slot-${slot.key}`);
              const current = slot.sessions.find((s) => a.sessionIds.includes(s.id))?.id ?? "";
              const error = errors[id];
              const setChoice = (sessionId: string) => {
                const others = a.sessionIds.filter((x) => !slot.sessions.some((s) => s.id === x));
                onChange(sessionId ? [...others, sessionId] : others);
              };
              return (
                <fieldset key={slot.key} aria-describedby={error ? `${id}-error` : undefined}>
                  <legend className="mb-2 font-medium text-ink">
                    {day?.label}, {clock(slot.start)}
                  </legend>
                  <div id={id} tabIndex={-1} className="divide-y divide-line rounded-[var(--radius-panel)] border border-line">
                    {slot.sessions.map((s) => {
                      const left = inPerson ? sessionSeatsLeft(s.id, orders, draft, a.id) : null;
                      const selected = current === s.id;
                      const full = left !== null && left <= 0 && !selected;
                      return (
                        <label
                          key={s.id}
                          className={`flex gap-3 px-4 py-3 transition-colors ${
                            selected ? "bg-green-soft" : full ? "cursor-not-allowed" : "cursor-pointer hover:bg-band"
                          }`}
                        >
                          <input
                            type="radio"
                            className="radio mt-1"
                            name={`${a.id}-${slot.key}`}
                            checked={selected}
                            disabled={full}
                            onChange={() => setChoice(s.id)}
                          />
                          <span className={`min-w-0 flex-1 ${full ? "opacity-60" : ""}`}>
                            <span className="block font-medium leading-snug text-ink">
                              <span className="tabular">{s.code}</span> {s.title}
                            </span>
                            <span className="mt-0.5 block text-sm text-muted">
                              {clock(s.start)} to {clock(s.end)}, {s.room}. {s.speaker}
                            </span>
                            <span className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm">
                              <span>{credits(s.credits)}</span>
                              {s.feeCents > 0 && <span>Lab fee {price(s.feeCents)}</span>}
                              {!inPerson && (
                                <span className="inline-flex items-center gap-1 text-green-ink">
                                  <Icon name="stream" size={14} /> Streamed
                                </span>
                              )}
                              {left !== null && (
                                <span className={`tabular ${left <= 0 ? "font-medium text-red" : left <= 10 ? "font-medium text-amber" : "text-muted"}`}>
                                  {left <= 0 ? "Full" : `${left} ${left === 1 ? "seat" : "seats"} left`}
                                </span>
                              )}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                    <label className={`flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 ${current === "" ? "bg-band" : "hover:bg-band"}`}>
                      <input type="radio" className="radio" name={`${a.id}-${slot.key}`} checked={current === ""} onChange={() => setChoice("")} />
                      <span className="text-muted">No session at this time</span>
                    </label>
                  </div>
                  {error && (
                    <p id={`${id}-error`} className="field-error">
                      {error}
                    </p>
                  )}
                </fieldset>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
