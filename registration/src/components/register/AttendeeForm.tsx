"use client";

import { EVENT } from "@/data/event";
import { TICKET_BY_ID, TICKETS } from "@/data/tickets";
import { price } from "@/lib/format";
import {
  displayName, type Draft, type DraftAttendee, type Errors, fieldId, PROFESSION_OPTIONS, ticketPlacesLeft,
} from "@/lib/registration";
import type { Order, TicketTypeId } from "@/lib/types";
import { SelectField, TextField } from "./Field";

interface Props {
  attendee: DraftAttendee;
  index: number;
  draft: Draft;
  orders: Order[];
  errors: Errors;
  canRemove: boolean;
  onChange: (patch: Partial<DraftAttendee>) => void;
  onRemove: () => void;
}

export function AttendeeForm({ attendee: a, index, draft, orders, errors, canRemove, onChange, onRemove }: Props) {
  const f = (field: string) => fieldId(a.id, field);
  const t = a.ticketTypeId ? TICKET_BY_ID[a.ticketTypeId] : null;
  const needsLicence = !!t?.requires.includes("licence");
  const licenceOptional = a.profession === "Practice manager" || a.profession.startsWith("Other");
  const orgLabel = a.ticketTypeId === "booth" ? "Exhibiting company" : a.ticketTypeId === "student" ? "School and program" : "Clinic or organization";

  return (
    <section className="border-t border-line pt-8 first:border-t-0 first:pt-0" aria-labelledby={`${a.id}-legend`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${a.id}-legend`} className="text-[28px]">
          <span className="sr-only">Attendee {index + 1}: </span>
          {displayName(a, index)}
        </h2>
        {canRemove && (
          <button type="button" onClick={onRemove} className="min-h-11 px-1 text-[15px] font-medium text-red underline underline-offset-4">
            Remove<span className="sr-only"> {displayName(a, index)}</span>
          </button>
        )}
      </div>

      <fieldset className="mt-4" aria-describedby={errors[f("ticket")] ? `${f("ticket")}-error` : undefined}>
        <legend className="field-label">Pass</legend>
        <div id={f("ticket")} tabIndex={-1} className="divide-y divide-line rounded-[var(--radius-panel)] border border-line">
          {TICKETS.map((ticket) => {
            const left = ticketPlacesLeft(ticket.id, orders, draft, a.id);
            const selected = a.ticketTypeId === ticket.id;
            const soldOut = left <= 0 && !selected;
            return (
              <label
                key={ticket.id}
                className={`flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 transition-colors ${
                  selected ? "bg-green-soft" : soldOut ? "cursor-not-allowed opacity-60" : "hover:bg-band"
                }`}
              >
                <input
                  type="radio"
                  name={`${a.id}-ticket`}
                  value={ticket.id}
                  checked={selected}
                  disabled={soldOut}
                  onChange={() => onChange({ ticketTypeId: ticket.id as TicketTypeId, day: ticket.days === "one" ? a.day : null })}
                  className="radio"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{ticket.name}</span>
                  <span className={`tabular block text-sm ${left <= 10 ? "text-amber" : "text-muted"}`}>
                    {soldOut ? "Sold out" : `${left} ${ticket.id === "booth" ? (left === 1 ? "booth" : "booths") : left === 1 ? "place" : "places"} left`}
                  </span>
                </span>
                <span className="tabular font-display text-[22px] font-semibold text-ink">{price(ticket.priceCents)}</span>
              </label>
            );
          })}
        </div>
        {errors[f("ticket")] && (
          <p id={`${f("ticket")}-error`} className="field-error">
            {errors[f("ticket")]}
          </p>
        )}
      </fieldset>

      {t?.days === "one" && (
        <fieldset className="mt-5" aria-describedby={errors[f("day")] ? `${f("day")}-error` : undefined}>
          <legend className="field-label">Which day?</legend>
          <div id={f("day")} tabIndex={-1} className="flex flex-wrap gap-2">
            {EVENT.days.map((d) => (
              <label
                key={d.id}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-btn)] border px-4 ${
                  a.day === d.id ? "border-green-ink bg-green-soft text-ink" : "border-line-strong hover:border-navy"
                }`}
              >
                <input type="radio" className="radio" name={`${a.id}-day`} value={d.id} checked={a.day === d.id} onChange={() => onChange({ day: d.id })} />
                {d.label}
              </label>
            ))}
          </div>
          {errors[f("day")] && (
            <p id={`${f("day")}-error`} className="field-error">
              {errors[f("day")]}
            </p>
          )}
        </fieldset>
      )}

      <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <TextField id={f("firstName")} label="First name" required autoComplete={index === 0 ? "given-name" : "off"} value={a.firstName} onChange={(v) => onChange({ firstName: v })} error={errors[f("firstName")]} />
        <TextField id={f("lastName")} label="Last name" required autoComplete={index === 0 ? "family-name" : "off"} value={a.lastName} onChange={(v) => onChange({ lastName: v })} error={errors[f("lastName")]} />
        <TextField
          id={f("email")} label="Email" type="email" required autoComplete={index === 0 ? "email" : "off"} value={a.email}
          onChange={(v) => onChange({ email: v })} error={errors[f("email")]}
          hint={t?.attendance === "virtual" ? "The join link and ticket go here." : "The QR ticket goes here."}
        />
        <TextField id={f("organization")} label={orgLabel} required autoComplete={index === 0 ? "organization" : "off"} value={a.organization} onChange={(v) => onChange({ organization: v })} error={errors[f("organization")]} />

        {needsLicence && (
          <SelectField id={f("profession")} label="Profession" required value={a.profession} onChange={(v) => onChange({ profession: v })} error={errors[f("profession")]}>
            <option value="">Choose a profession</option>
            {PROFESSION_OPTIONS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </SelectField>
        )}
        {needsLicence && (
          <TextField
            id={f("licenceNumber")} label="Licence number" required={!licenceOptional} value={a.licenceNumber}
            onChange={(v) => onChange({ licenceNumber: v.toUpperCase() })} error={errors[f("licenceNumber")]}
            hint="Credits are reported against this number." placeholder="RDH-04821" autoComplete="off"
          />
        )}
        {a.ticketTypeId === "student" && (
          <TextField id={f("studentId")} label="Student ID" required value={a.studentId} onChange={(v) => onChange({ studentId: v })} error={errors[f("studentId")]} hint="Bring the matching student card to the desk." autoComplete="off" />
        )}
        {a.ticketTypeId === "booth" && (
          <TextField id={f("boothStaff")} label="Second booth staff name" value={a.boothStaff} onChange={(v) => onChange({ boothStaff: v })} hint="Their badge prints with the booth's." autoComplete="off" />
        )}
        {t?.attendance !== "virtual" && (
          <>
            <TextField id={f("dietary")} label="Dietary needs" value={a.dietary} onChange={(v) => onChange({ dietary: v })} autoComplete="off" />
            <TextField id={f("accessibility")} label="Access needs" value={a.accessibility} onChange={(v) => onChange({ accessibility: v })} hint="Seating, hearing loop, or anything else that helps." autoComplete="off" />
          </>
        )}
      </div>
    </section>
  );
}
