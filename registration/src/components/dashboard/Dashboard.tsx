"use client";

import { useMemo, useState } from "react";
import { DEMO_NOW, EVENT } from "@/data/event";
import { creditBands, creditsEarned, localDate, promoStats, registrationsByDay, revenueByTicket, sessionFill, totals } from "@/lib/analytics";
import { countArrivals } from "@/lib/checkin";
import { attendeesCsv, ordersCsv } from "@/lib/csv";
import { money, price } from "@/lib/format";
import { creditsFor } from "@/lib/registration";
import { resetDemo } from "@/lib/store";
import { DeskTabs } from "../desk/DeskTabs";
import { useDeskData } from "../desk/useDeskData";
import { Icon } from "../Icon";
import { TimelineChart } from "./TimelineChart";

function download(name: string, text: string) {
  // A byte-order mark makes Excel read the file as UTF-8, so accented names survive.
  const blob = new Blob(["﻿", text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Dashboard() {
  const { orders, attendees, state } = useDeskData();
  const [confirmReset, setConfirmReset] = useState(false);
  const [exported, setExported] = useState("");

  const today = useMemo(() => {
    const local = orders.filter((o) => o.source === "local").map((o) => localDate(o.createdAt));
    const demo = localDate(DEMO_NOW);
    return local.reduce((m, d) => (d > m ? d : m), demo);
  }, [orders]);
  const points = useMemo(() => registrationsByDay(orders, "2026-09-14", today), [orders, today]);
  const sums = useMemo(() => totals(orders), [orders]);
  const revenue = useMemo(() => revenueByTicket(orders), [orders]);
  const promos = useMemo(() => promoStats(orders, DEMO_NOW), [orders]);
  const fill = useMemo(() => sessionFill(orders), [orders]);
  const bands = useMemo(() => creditBands(attendees), [attendees]);
  const credits = useMemo(() => {
    const learners = attendees.filter((a) => a.ticketTypeId !== "booth");
    const booked = learners.reduce((s, a) => s + creditsFor(a), 0);
    const earned = learners.reduce((s, a) => s + creditsEarned(a, state), 0);
    return { booked, earned, learners: learners.length };
  }, [attendees, state]);
  const arrivedThu = useMemo(() => countArrivals(attendees, state, "thu"), [attendees, state]);
  const hereThu = arrivedThu.reduce((s, c) => s + c.arrived, 0);
  const expectedThu = arrivedThu.reduce((s, c) => s + c.expected, 0);
  const lastWeek = points.slice(-7).reduce((s, p) => s + p.added, 0);
  const maxRevenue = Math.max(...revenue.map((r) => r.netCents));
  const maxBand = Math.max(...bands.map((b) => b.attendees));
  const localCount = orders.filter((o) => o.source === "local").length;

  function exportFile(kind: "attendees" | "orders") {
    const stamp = localDate(new Date().toISOString());
    if (kind === "attendees") download(`saohp-2027-attendees-${stamp}.csv`, attendeesCsv(orders, state));
    else download(`saohp-2027-orders-${stamp}.csv`, ordersCsv(orders));
    setExported(kind === "attendees" ? `Exported ${attendees.length} attendees.` : `Exported ${orders.length} orders.`);
  }

  return (
    <div className="pb-14">
      <div className="border-b border-line bg-band">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
          <h1 className="sr-only">Organizer dashboard</h1>
          <DeskTabs current="dashboard" />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => exportFile("attendees")}>
              Attendees CSV
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => exportFile("orders")}>
              Orders CSV
            </button>
          </div>
          <p className="sr-only" role="status">
            {exported}
          </p>
        </div>
      </div>

      <div className="wrap">
        {/* Headline figures: one line, no cards */}
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 border-b border-line pb-8 md:grid-cols-4">
          <div>
            <dt className="text-[15px] text-muted">Registered</dt>
            <dd className="tabular font-display text-[44px] font-semibold leading-none text-ink">{sums.attendees}</dd>
            <dd className="mt-1 text-sm">
              {lastWeek} in the last 7 days, {sums.orders} orders
            </dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">Revenue before tax</dt>
            <dd className="tabular font-display text-[44px] font-semibold leading-none text-ink">{price(Math.round(sums.netCents / 100) * 100)}</dd>
            <dd className="mt-1 text-sm">after {price(Math.round(sums.discountCents / 100) * 100)} in discounts</dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">Awaiting payment</dt>
            <dd className="tabular font-display text-[44px] font-semibold leading-none text-ink">{price(Math.round(sums.invoicedCents / 100) * 100)}</dd>
            <dd className="mt-1 text-sm">on invoice, tax included</dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">Checked in, Thursday</dt>
            <dd className="tabular font-display text-[44px] font-semibold leading-none text-ink">
              {hereThu}
              <span className="font-sans text-lg font-normal text-muted"> of {expectedThu}</span>
            </dd>
            <dd className="mt-1 text-sm">sample arrivals plus this device</dd>
          </div>
        </dl>

        <section className="mt-10" aria-labelledby="timeline-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="timeline-title" className="text-[30px]">
              Registrations to date
            </h2>
            <p className="text-sm text-muted">Attendees, by the day their order was placed</p>
          </div>
          <div className="mt-3">
            <TimelineChart
              points={points}
              notes={[
                { date: "2026-10-06", label: "Member newsletter" },
                { date: "2026-11-18", label: "Reminder email" },
              ]}
            />
          </div>
        </section>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="revenue-title" className="min-w-0">
            <h2 id="revenue-title" className="text-[30px]">
              Revenue by pass
            </h2>
            <p className="mt-1 text-sm text-muted">Pass price and lab fees, less discounts, before tax</p>
            <ul className="mt-4 grid gap-4">
              {revenue.map((r) => (
                <li key={r.ticketId}>
                  <div className="flex items-baseline justify-between gap-4 text-[15px]">
                    <span className="text-ink">{r.name}</span>
                    <span className="tabular text-ink">{money(r.netCents)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="h-2.5 flex-1">
                      <div className="h-full rounded-r-[4px] bg-navy" style={{ width: `${(r.netCents / maxRevenue) * 100}%`, minWidth: 2 }} />
                    </div>
                    <span className="tabular w-24 shrink-0 text-right text-sm text-muted">{r.attendees} {r.ticketId === "booth" ? "booths" : "people"}</span>
                  </div>
                </li>
              ))}
            </ul>
            <p className="tabular mt-4 border-t border-line pt-3 text-sm">
              Tax collected: GST {money(sums.gstCents)}, SK PST {money(sums.pstCents)}{" "}
              <span className="text-muted">(sample rates)</span>
            </p>
          </section>

          <section aria-labelledby="promo-title" className="min-w-0">
            <h2 id="promo-title" className="text-[30px]">
              Promo codes
            </h2>
            <p className="mt-1 text-sm text-muted">Uses include redemptions before these orders</p>
            <div className="mt-4">
              <table className="tabular w-full text-left text-[15px]">
                <thead>
                  <tr className="border-b border-line-strong text-sm text-muted">
                    <th scope="col" className="py-2 pr-3 font-medium">Code</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Used</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Discount</th>
                    <th scope="col" className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {promos.map((p) => (
                    <tr key={p.code} className="border-b border-line">
                      <th scope="row" className="py-2.5 pr-3 text-left font-medium text-ink">
                        {p.code}
                        <span className="block text-sm font-normal text-muted">{p.label}</span>
                      </th>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-right align-top">
                        {p.uses}
                        {p.maxUses !== null && <span className="text-muted"> / {p.maxUses}</span>}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-right align-top">{money(p.discountCents)}</td>
                      <td className={`whitespace-nowrap py-2.5 align-top ${p.status === "active" ? "text-green-ink" : "text-muted"}`}>
                        {p.status === "active" ? "Active" : p.status === "used up" ? "Used up" : "Expired"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="fill-title" className="min-w-0 lg:col-span-2">
            <h2 id="fill-title" className="text-[30px]">
              Seats by session
            </h2>
            <p className="mt-1 text-sm text-muted">In-person bookings against room capacity. Virtual viewers don&apos;t take a seat.</p>
            <ul className="mt-4 grid grid-cols-1 gap-x-16 gap-y-3 md:grid-cols-2">
              {fill.map((f) => {
                const pct = f.taken / f.capacity;
                const full = f.taken >= f.capacity;
                const day = EVENT.days.find((d) => d.id === f.session.day)?.short;
                return (
                  <li key={f.session.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1">
                    <span className="truncate text-[15px] text-ink">
                      <span className="tabular font-medium">{f.session.code}</span> {f.session.title}
                    </span>
                    <span className={`tabular text-[15px] ${full ? "font-medium text-red" : "text-ink"}`}>
                      {f.taken}
                      <span className="text-muted"> / {f.capacity}</span>
                    </span>
                    <div className="col-span-2 flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-[4px] bg-line">
                        <div
                          className={`h-full rounded-[4px] ${full ? "bg-red" : pct >= 0.9 ? "bg-amber" : "bg-navy"}`}
                          style={{ width: `${Math.min(100, pct * 100)}%` }}
                        />
                      </div>
                      <span className="w-32 shrink-0 whitespace-nowrap text-right text-sm text-muted">
                        {day}, {f.session.kind === "workshop" ? "workshop" : f.session.room === "Sid Buckwold Theatre" ? "theatre" : f.session.room}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="credits-title" className="min-w-0 lg:col-span-2">
            <h2 id="credits-title" className="text-[30px]">
              Continuing-education credits
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
              <dl className="grid content-start gap-5">
                <div>
                  <dt className="text-[15px] text-muted">Booked across {credits.learners} attendees</dt>
                  <dd className="tabular font-display text-[40px] font-semibold leading-none text-ink">
                    {credits.booked.toLocaleString("en-CA")}
                  </dd>
                  <dd className="mt-1 text-sm">{(credits.booked / credits.learners).toFixed(1)} credits per attendee on average</dd>
                </div>
                <div>
                  <dt className="text-[15px] text-muted">Earned so far</dt>
                  <dd className="tabular font-display text-[40px] font-semibold leading-none text-ink">
                    {credits.earned.toLocaleString("en-CA")}
                  </dd>
                  <dd className="mt-1 text-sm">
                    In-person sessions on days the attendee checked in. Virtual credits are added from watch time after the event.
                  </dd>
                </div>
              </dl>
              <div>
                <p className="text-[15px] text-ink">Attendees by credits booked</p>
                <ul className="mt-3 grid gap-2.5">
                  {bands.map((b) => (
                    <li key={b.label} className="grid grid-cols-[96px_minmax(0,1fr)_48px] items-center gap-3 text-[15px]">
                      <span className="text-muted">{b.label}</span>
                      <div className="h-5">
                        <div className="h-full rounded-r-[4px] bg-green-ink" style={{ width: `${(b.attendees / maxBand) * 100}%`, minWidth: 2 }} />
                      </div>
                      <span className="tabular text-right text-ink">{b.attendees}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted">The attendees CSV has booked and earned credits per licence number, ready for the credit report.</p>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-14 border-t border-line pt-6" aria-labelledby="data-title">
          <h2 id="data-title" className="font-sans text-lg font-medium">
            Demo data
          </h2>
          <p className="mt-1 max-w-2xl text-[15px]">
            {orders.length - localCount} sample orders, plus {localCount} made on this device. Resetting removes this
            device&apos;s orders, check-ins and any registration in progress. Sample data stays.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {confirmReset ? (
              <>
                <span className="text-[15px]">Reset everything on this device?</span>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    resetDemo();
                    setConfirmReset(false);
                  }}
                >
                  Yes, reset
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                  Keep my data
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(true)}>
                <Icon name="clock" />
                Reset demo data
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
