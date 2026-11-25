"use client";

import { useRef, useState } from "react";
import { type SeatCount, seatCount, sessionBooked } from "@/lib/capacity";
import { useLocalOrders } from "@/lib/store";
import { clock, credits, price } from "@/lib/format";
import type { DayId, EventDay, Session } from "@/lib/types";
import { Icon } from "./Icon";

interface Props {
  days: EventDay[];
  sessions: Session[];
  seats: Record<string, SeatCount | null>;
}

const KIND_LABEL: Record<Session["kind"], string> = {
  plenary: "Plenary, included",
  agm: "Members' meeting, included",
  workshop: "Hands-on workshop",
  session: "Session",
};

export function Programme({ days, sessions, seats }: Props) {
  const [active, setActive] = useState<DayId>(days[0].id);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKey(e: React.KeyboardEvent, index: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? days.length - 1 : (index + dir + days.length) % days.length;
    setActive(days[next].id);
    tabs.current[next]?.focus();
  }

  // Seed counts come from the server; add any orders made on this device.
  const local = useLocalOrders();
  const live = (id: string): SeatCount | null => {
    const seed = seats[id];
    if (!seed || !local.length) return seed ?? null;
    return seatCount(seed.capacity, seed.taken + sessionBooked(local, id));
  };
  const daySessions = sessions.filter((s) => s.day === active);
  const starts = [...new Set(daySessions.map((s) => s.start))];

  return (
    <div>
      <div role="tablist" aria-label="Conference days" className="flex border-b border-line">
        {days.map((d, i) => {
          const selected = d.id === active;
          return (
            <button
              key={d.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${d.id}`}
              aria-selected={selected}
              aria-controls={`panel-${d.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(d.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`-mb-px min-h-12 flex-1 border-b-[3px] px-2 text-left font-medium transition-colors sm:flex-none sm:px-6 ${
                selected ? "border-green text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              <span className="sm:hidden">{d.short}</span>
              <span className="hidden sm:inline">{d.label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} tabIndex={0} className="pt-2">
        {starts.map((start) => (
          <div key={start} className="grid gap-x-8 border-b border-line py-5 last:border-b-0 md:grid-cols-[120px_1fr]">
            <p className="tabular mb-2 font-display text-xl font-semibold text-ink md:mb-0 md:pt-0.5">{clock(start)}</p>
            <ul className="grid gap-5 lg:grid-cols-2 lg:gap-x-10">
              {daySessions
                .filter((s) => s.start === start)
                .map((s) => (
                  <SessionRow key={s.id} session={s} seats={live(s.id)} />
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function SessionRow({ session: s, seats }: { session: Session; seats: SeatCount | null }) {
  const included = s.kind === "plenary" || s.kind === "agm";
  return (
    <li className={included ? "lg:col-span-2" : undefined}>
      <p className="text-sm text-muted">
        <span className="tabular font-medium text-ink">{s.code}</span>
        <span aria-hidden="true"> · </span>
        {KIND_LABEL[s.kind]}
        <span aria-hidden="true"> · </span>
        {clock(s.start)} to {clock(s.end)}
      </p>
      <h3 className={`mt-1 font-sans font-medium leading-snug ${included ? "text-xl" : "text-[17px]"}`}>{s.title}</h3>
      <p className="mt-1 text-[15px]">
        {s.speaker}, <span className="text-muted">{s.speakerRole}</span>
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="pin" size={15} className="text-muted" />
          {s.room}
        </span>
        {s.credits > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <Icon name="award" size={15} className="text-muted" />
            {credits(s.credits)}
          </span>
        )}
        {s.streamed && (
          <span className="inline-flex items-center gap-1.5 text-green-ink">
            <Icon name="stream" size={15} />
            Streamed live
          </span>
        )}
        {s.feeCents > 0 && <span>Lab fee {price(s.feeCents)}</span>}
      </p>
      {seats && <SeatLine seats={seats} />}
    </li>
  );
}

function SeatLine({ seats }: { seats: SeatCount }) {
  const text =
    seats.status === "full"
      ? "Full in the room"
      : seats.status === "low"
        ? `${seats.remaining} of ${seats.capacity} seats left`
        : `${seats.remaining} ${seats.remaining === 1 ? "seat" : "seats"} left`;
  return (
    <div className="mt-2.5 flex max-w-xs items-center gap-3">
      <div className="meter flex-1" data-status={seats.status} aria-hidden="true">
        <span style={{ width: `${Math.min(100, (seats.taken / seats.capacity) * 100)}%` }} />
      </div>
      <p
        className={`tabular shrink-0 text-sm ${
          seats.status === "full" ? "font-medium text-red" : seats.status === "low" ? "font-medium text-amber" : "text-muted"
        }`}
      >
        {text}
      </p>
    </div>
  );
}
