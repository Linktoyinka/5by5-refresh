"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EVENT } from "@/data/event";
import { SEED_ORDERS } from "@/data/seed-orders";
import { TICKET_BY_ID } from "@/data/tickets";
import {
  arrival, buildState, countArrivals, deskClock, deskTime, expectedOn, resolveScan, type ScanResult, searchAttendees,
  seedCheckIns,
} from "@/lib/checkin";
import { joinUrl } from "@/lib/ics";
import { appendCheckIn, useCheckIns } from "@/lib/store";
import type { Attendee, DayId } from "@/lib/types";
import { useAllOrders } from "@/lib/use-all-orders";
import { Icon } from "../Icon";
import { Badge } from "./Badge";
import { Scanner } from "./Scanner";

const STATIONS = ["Lobby desk 1", "Lobby desk 2", "Exhibit hall door"];
const SEED_EVENTS = seedCheckIns(SEED_ORDERS);

type Panel =
  | { kind: "result"; result: ScanResult; source: "scan" | "typed" | "search" }
  | { kind: "undone"; attendee: Attendee }
  | null;

export function CheckInDesk() {
  const orders = useAllOrders();
  const localEvents = useCheckIns();
  const [day, setDay] = useState<DayId>("thu");
  const [station, setStation] = useState(STATIONS[0]);
  const [code, setCode] = useState("");
  const [query, setQuery] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const [printing, setPrinting] = useState<Attendee | null>(null);
  const [openedAt] = useState(() => Date.now());
  const [clock, setClock] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => setClock(deskClock(day, openedAt));
    tick();
    const t = window.setInterval(tick, 15000);
    return () => window.clearInterval(t);
  }, [day, openedAt]);

  const attendees = useMemo(() => orders.flatMap((o) => o.attendees), [orders]);
  const byCode = useMemo(() => new Map(attendees.map((a) => [a.ticketCode, a])), [attendees]);
  const events = useMemo(() => [...SEED_EVENTS, ...localEvents], [localEvents]);
  const state = useMemo(() => buildState(events), [events]);
  const counts = useMemo(() => countArrivals(attendees, state, day), [attendees, state, day]);
  const results = useMemo(() => searchAttendees(attendees, query), [attendees, query]);
  const recent = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ attendee: Attendee; at: string; station: string }> = [];
    for (let i = events.length - 1; i >= 0 && list.length < 6; i--) {
      const e = events[i];
      if (e.day !== day || seen.has(e.ticketCode)) continue;
      seen.add(e.ticketCode);
      const a = byCode.get(e.ticketCode);
      if (e.action === "in" && a && arrival(state, e.ticketCode, day).checkedIn) list.push({ attendee: a, at: e.at, station: e.station });
    }
    return list;
  }, [events, day, byCode, state]);

  const totalExpected = counts.reduce((s, c) => s + c.expected, 0);
  const totalArrived = counts.reduce((s, c) => s + c.arrived, 0);
  const dayInfo = EVENT.days.find((d) => d.id === day)!;

  useEffect(() => {
    const done = () => {
      document.documentElement.classList.remove("print-badge");
      setPrinting(null);
    };
    window.addEventListener("afterprint", done);
    return () => window.removeEventListener("afterprint", done);
  }, []);

  /** Typed and scanned codes keep focus in the code box for the next guest; search picks move focus to the result. */
  function show(next: Panel, moveFocus = true) {
    setPanel(next);
    if (moveFocus) window.setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 20);
  }

  function handle(input: string, source: "scan" | "typed" | "search", override = false) {
    const result = resolveScan(input, byCode, state, day, override);
    if (result.kind === "checked-in") {
      appendCheckIn({ ticketCode: result.attendee.ticketCode, day, action: "in", at: deskClock(day, openedAt), station });
    }
    show({ kind: "result", result, source }, source === "search");
  }

  function lookup(a: Attendee) {
    const now = arrival(state, a.ticketCode, day);
    const result: ScanResult =
      TICKET_BY_ID[a.ticketTypeId].attendance === "virtual"
        ? { kind: "virtual", attendee: a }
        : now.checkedIn && now.at
          ? { kind: "already", attendee: a, at: now.at, station: now.station }
          : !expectedOn(a, day)
            ? { kind: "wrong-day", attendee: a, validDay: a.day }
            : { kind: "checked-in", attendee: a };
    // A search only selects someone; checking in is a separate tap.
    if (result.kind === "checked-in") show({ kind: "result", result: { kind: "already", attendee: a, at: "", station: null }, source: "search" });
    else show({ kind: "result", result, source: "search" });
  }

  function undo(a: Attendee) {
    appendCheckIn({ ticketCode: a.ticketCode, day, action: "undo", at: deskClock(day, openedAt), station });
    show({ kind: "undone", attendee: a });
  }

  function printBadge(a: Attendee) {
    setPrinting(a);
    document.documentElement.classList.add("print-badge");
    window.setTimeout(() => window.print(), 60);
  }

  return (
    <div className="pb-10">
      {/* Desk bar: day, station, clock and the headline count */}
      <div className="border-b border-line bg-band">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
          <h1 className="text-[30px]">Check-in</h1>
          <div role="group" aria-label="Event day" className="flex rounded-[var(--radius-btn)] border border-line-strong bg-white p-0.5">
            {EVENT.days.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={day === d.id}
                onClick={() => {
                  setDay(d.id);
                  setPanel(null);
                }}
                className={`min-h-11 rounded-[3px] px-3.5 text-[15px] font-medium ${day === d.id ? "bg-navy text-white" : "text-ink hover:bg-band"}`}
              >
                {d.short}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[15px]">
            <span className="text-muted">Station</span>
            <select className="input select min-h-11 w-auto py-1.5" value={station} onChange={(e) => setStation(e.target.value)}>
              {STATIONS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <p className="tabular ml-auto text-[15px] text-muted">
            {dayInfo.label}
            {clock ? `, ${deskTime(clock)}` : ""}
          </p>
        </div>
      </div>

      <div className="wrap mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:gap-10">
        {/* Left: scan, type, and the result of the last action */}
        <section aria-labelledby="scan-title" className="min-w-0">
          <h2 id="scan-title" className="sr-only">
            Scan or type a ticket
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <Scanner onCode={(c) => handle(c, "scan")} />
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!code.trim()) return;
                  handle(code, "typed");
                  setCode("");
                  codeRef.current?.focus();
                }}
              >
                <label htmlFor="ticket-code" className="sr-only">
                  Ticket code
                </label>
                <input
                  ref={codeRef}
                  id="ticket-code"
                  className="input tabular min-h-12 uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Type a ticket code"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-describedby="code-hint"
                />
                <button type="submit" className="btn btn-primary min-h-12 shrink-0">
                  Check in
                </button>
              </form>
              <p id="code-hint" className="field-hint mt-1.5">
                Handheld scanners that type the code and press Enter work here too.
              </p>

              <section aria-labelledby="recent-title" className="mt-8">
                <h2 id="recent-title" className="text-[24px]">
                  Latest arrivals
                </h2>
                {recent.length === 0 ? (
                  <p className="mt-2 text-[15px] text-muted">No one has checked in on {dayInfo.label} yet.</p>
                ) : (
                  <ol className="mt-2 divide-y divide-line border-y border-line text-[15px]">
                    {recent.map((r) => (
                      <li key={r.attendee.id} className="flex items-baseline gap-3 py-2">
                        <span className="tabular w-[68px] shrink-0 text-muted">{deskTime(r.at)}</span>
                        <span className="min-w-0 flex-1 truncate text-ink">
                          {r.attendee.firstName} {r.attendee.lastName}
                        </span>
                        <span className="shrink-0 text-sm text-muted">{r.station}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>

            <div ref={panelRef} tabIndex={-1} aria-live="polite" className="min-w-0 outline-none">
              <ResultPanel
                panel={panel}
                day={day}
                state={state}
                onCheckIn={(a, override) => handle(a.ticketCode, "search", override)}
                onUndo={undo}
                onPrint={printBadge}
                onSearch={() => document.getElementById("desk-search")?.focus()}
              />
            </div>
          </div>
        </section>

        {/* Right: live counts, search, recent arrivals */}
        <div className="grid min-w-0 grid-cols-1 content-start gap-8">
          <section aria-labelledby="counts-title">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="counts-title" className="text-[24px]">
                Here today
              </h2>
              <p className="tabular" aria-live="polite">
                <span className="font-display text-[30px] font-semibold text-ink">{totalArrived}</span>
                <span className="text-muted"> of {totalExpected}</span>
              </p>
            </div>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {counts.map((c) => (
                <li key={c.ticketId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-2.5 text-[15px]">
                  <span className="truncate">{c.name}</span>
                  <span className="tabular text-ink">
                    {c.arrived}
                    <span className="text-muted"> / {c.expected}</span>
                  </span>
                  <div className="meter col-span-2" aria-hidden="true">
                    <span style={{ width: `${c.expected ? (c.arrived / c.expected) * 100 : 0}%`, background: "var(--color-green-ink)" }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted">
              Virtual passes don&apos;t check in here. Their join link counts attendance online.
            </p>
          </section>

          <section aria-labelledby="search-title">
            <h2 id="search-title" className="text-[24px]">
              Find someone
            </h2>
            <label htmlFor="desk-search" className="sr-only">
              Search by name, clinic, email or ticket code
            </label>
            <input
              id="desk-search"
              type="search"
              className="input mt-2 min-h-12"
              placeholder="Name, clinic, email or code"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
            <p className="sr-only" role="status">
              {query ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : ""}
            </p>
            {query && (
              <ul className="mt-2 max-h-[360px] divide-y divide-line overflow-y-auto border-y border-line">
                {results.length === 0 && <li className="py-3 text-[15px] text-muted">No one matches &ldquo;{query}&rdquo;.</li>}
                {results.map((a) => {
                  const st = arrival(state, a.ticketCode, day);
                  const virtual = TICKET_BY_ID[a.ticketTypeId].attendance === "virtual";
                  return (
                    <li key={a.id}>
                      <button type="button" onClick={() => lookup(a)} className="flex min-h-14 w-full items-center gap-3 px-1 py-2 text-left hover:bg-band">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-ink">
                            {a.firstName} {a.lastName}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {a.organization} · {TICKET_BY_ID[a.ticketTypeId].name}
                          </span>
                        </span>
                        <span className={`tabular shrink-0 text-sm ${st.checkedIn ? "font-medium text-green-ink" : "text-muted"}`}>
                          {virtual ? "Online" : st.checkedIn && st.at ? `In ${deskTime(st.at)}` : expectedOn(a, day) ? "Not here yet" : "Other day"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

        </div>
      </div>

      {/* Print-only badges: the desk swaps to these when a badge is printed */}
      <div id="badge-print" aria-hidden="true">
        {printing && (
          <>
            <Badge attendee={printing} />
            {printing.boothStaff && <Badge attendee={printing} name={printing.boothStaff} />}
          </>
        )}
      </div>
    </div>
  );
}

function ResultPanel({
  panel, day, state, onCheckIn, onUndo, onPrint, onSearch,
}: {
  panel: Panel;
  day: DayId;
  state: ReturnType<typeof buildState>;
  onCheckIn: (a: Attendee, override?: boolean) => void;
  onUndo: (a: Attendee) => void;
  onPrint: (a: Attendee) => void;
  onSearch: () => void;
}) {
  if (!panel) {
    return (
      <div className="flex h-full min-h-48 flex-col justify-center rounded-[var(--radius-panel)] border border-dashed border-line-strong px-6 py-8 text-center">
        <p className="font-display text-2xl font-semibold text-ink">Ready for the next guest</p>
        <p className="mt-1 text-[15px] text-muted">Scan a ticket, type a code, or find someone by name.</p>
      </div>
    );
  }

  if (panel.kind === "undone") {
    return (
      <Card tone="neutral" icon="clock" title="Check-in undone" attendee={panel.attendee}>
        <p>
          {panel.attendee.firstName} is marked as not here yet. Their badge, if printed, is still valid.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={() => onCheckIn(panel.attendee)}>
            Check in again
          </button>
        </div>
      </Card>
    );
  }

  const r = panel.result;
  if (r.kind === "invalid") {
    return (
      <Card tone="red" icon="scan" title="That isn't a ticket code">
        <p>
          &ldquo;{r.input}&rdquo; doesn&apos;t match the SAO-XXXX-XXXX pattern, or a character is mistyped. The last
          character is a check, so one wrong letter is caught here.
        </p>
      </Card>
    );
  }
  if (r.kind === "not-found") {
    return (
      <Card tone="red" icon="scan" title="No registration with that code">
        <p>
          <span className="tabular font-medium">{r.code}</span> is a valid code but isn&apos;t registered for this event.
        </p>
        <button type="button" className="btn btn-ghost mt-4" onClick={onSearch}>
          Search by name instead
        </button>
      </Card>
    );
  }

  const a = r.attendee;
  const t = TICKET_BY_ID[a.ticketTypeId];
  const notes = [
    a.ticketTypeId === "student" ? `Check student card ${a.studentId}` : "",
    a.accessibility ? `Access: ${a.accessibility}` : "",
    a.dietary ? `Dietary: ${a.dietary}` : "",
  ].filter(Boolean);

  if (r.kind === "virtual") {
    const link = joinUrl(typeof window === "undefined" ? "" : window.location.origin, a.ticketCode);
    return (
      <Card tone="neutral" icon="monitor" title="Virtual pass, no badge" attendee={a}>
        <p>{a.firstName} attends online. Their personal join link:</p>
        <p className="mt-1 break-all">
          <a className="link" href={link}>
            {link.replace(/^https?:\/\//, "")}
          </a>
        </p>
        <button type="button" className="btn btn-ghost mt-4" onClick={() => navigator.clipboard?.writeText(link)}>
          Copy join link
        </button>
      </Card>
    );
  }

  if (r.kind === "wrong-day") {
    const valid = r.validDay ? EVENT.days.find((d) => d.id === r.validDay)?.label : null;
    return (
      <Card tone="amber" icon="calendar" title={valid ? `Day pass for ${valid}` : "Not expected today"} attendee={a}>
        <p>{valid ? `${a.firstName}'s pass doesn't cover today.` : "Exhibitor booths are open Thursday and Friday only."} Check with the registration lead before letting them in.</p>
        <button type="button" className="btn btn-ghost mt-4" onClick={() => onCheckIn(a, true)}>
          Check in anyway
        </button>
      </Card>
    );
  }

  const st = arrival(state, a.ticketCode, day);
  if (!st.checkedIn) {
    // Selected from search, not yet here.
    return (
      <Card tone="neutral" icon="users" title="Not checked in yet" attendee={a} notes={notes}>
        <div className="mt-1 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={() => onCheckIn(a)}>
            <Icon name="check" />
            Check in {a.firstName}
          </button>
        </div>
      </Card>
    );
  }

  const fresh = r.kind === "checked-in";
  return (
    <Card
      tone={fresh ? "green" : "amber"}
      icon="check"
      title={fresh ? "Checked in" : `Already checked in at ${st.at ? deskTime(st.at) : ""}`}
      attendee={a}
      notes={notes}
      sub={!fresh && st.station ? `at ${st.station}` : undefined}
    >
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => onPrint(a)}>
          {fresh ? "Print badge" : "Reprint badge"}
          {t.id === "booth" ? "s" : ""}
        </button>
        <button type="button" className="min-h-11 px-1 font-medium text-red underline underline-offset-4" onClick={() => onUndo(a)}>
          Undo check-in
        </button>
      </div>
      <div className="mt-5 hidden sm:block" aria-hidden="true">
        <Badge attendee={a} compact />
      </div>
    </Card>
  );
}

const TONES = {
  green: "border-green-ink bg-green-soft",
  amber: "border-amber bg-amber-soft",
  red: "border-red bg-red-soft",
  neutral: "border-line-strong bg-white",
} as const;
const ICON_TONE = { green: "text-green-ink", amber: "text-amber", red: "text-red", neutral: "text-muted" } as const;

function Card({
  tone, icon, title, sub, attendee, notes = [], children,
}: {
  tone: keyof typeof TONES;
  icon: Parameters<typeof Icon>[0]["name"];
  title: string;
  sub?: string;
  attendee?: Attendee;
  notes?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className={`rounded-[var(--radius-panel)] border-2 px-5 py-4 text-[15px] ${TONES[tone]}`}>
      <p className={`flex items-center gap-2 font-medium ${ICON_TONE[tone]}`}>
        <Icon name={icon} size={20} />
        <span className="text-ink">
          {title}
          {sub && <span className="font-normal text-muted"> {sub}</span>}
        </span>
      </p>
      {attendee && (
        <div className="mt-2">
          <p className="font-display text-[34px] font-semibold leading-tight text-ink">
            {attendee.firstName} {attendee.lastName}
          </p>
          <p>{attendee.organization}</p>
          <p className="text-muted">
            {TICKET_BY_ID[attendee.ticketTypeId].name}
            {attendee.day ? `, ${EVENT.days.find((d) => d.id === attendee.day)?.label}` : ""}
            <span aria-hidden="true"> · </span>
            <span className="tabular whitespace-nowrap">{attendee.ticketCode}</span>
          </p>
          {attendee.boothStaff && <p>Second badge: {attendee.boothStaff}</p>}
          {notes.length > 0 && (
            <ul className="mt-2 space-y-0.5 font-medium text-ink">
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="mt-3">{children}</div>
    </div>
  );
}
