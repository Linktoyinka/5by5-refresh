"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EVENT } from "@/data/event";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import { buildIcs, icsFileName, joinUrl } from "@/lib/ics";
import { clock, credits, money } from "@/lib/format";
import { creditsFor } from "@/lib/registration";
import { useLocalOrders } from "@/lib/store";
import type { Attendee, Order } from "@/lib/types";
import { Icon } from "../Icon";
import { QrCode } from "../QrCode";

export function Confirmation() {
  const local = useLocalOrders();
  const [ref, setRef] = useState<string | null | undefined>(undefined);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setRef(new URLSearchParams(window.location.search).get("ref"));
    setOrigin(window.location.origin);
  }, []);

  if (ref === undefined) return <p className="py-10 text-muted">Loading your tickets&hellip;</p>;
  const order = local.find((o) => o.reference === ref) ?? (ref ? undefined : local[local.length - 1]);

  if (!order) {
    return (
      <div className="max-w-xl py-6">
        <h1 className="text-[38px] sm:text-[46px]">We couldn&apos;t find that order</h1>
        <p className="mt-3">
          Tickets in this demo are kept on the device that registered. If you reset the demo data, the order is gone too.
        </p>
        <Link href="/register" className="btn btn-primary mt-6">
          Start a registration
        </Link>
      </div>
    );
  }

  return <OrderTickets order={order} origin={origin} />;
}

function OrderTickets({ order, origin }: { order: Order; origin: string }) {
  const paid = order.payment.status === "paid";
  const count = order.attendees.length;
  return (
    <div>
      <div className="grid gap-6 border-b border-line pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="flex items-center gap-2 font-medium text-green-ink">
            <Icon name="check" size={20} />
            {paid ? "Payment received (demo)" : "Registration confirmed, invoice to follow"}
          </p>
          <h1 className="mt-2 text-[40px] sm:text-[52px]">
            {count === 1 ? `You're registered, ${order.attendees[0].firstName}` : `${count} people registered`}
          </h1>
          <p className="mt-3 max-w-2xl">
            Order <span className="tabular font-medium text-ink">{order.reference}</span>. In a live event the receipt
            goes to {order.purchaser.email} and each ticket goes to its attendee. This demo sends no email, so the tickets
            are below.
          </p>
        </div>
        <dl className="tabular grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-[15px] md:text-right">
          <dt className="text-muted">Total</dt>
          <dd className="font-display text-[28px] font-semibold leading-none text-ink">{money(order.pricing.totalCents)}</dd>
          <dt className="text-muted">{paid ? "Paid with" : "Payment"}</dt>
          <dd className="text-ink">{paid ? `Test card ending ${order.payment.last4}` : "Invoice, net 30"}</dd>
          <dt className="text-muted">Tax</dt>
          <dd className="text-ink">
            {money(order.pricing.gstCents + order.pricing.pstCents)} <span className="text-muted">(sample rates)</span>
          </dd>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h2 className="text-[32px]">{count === 1 ? "Your ticket" : "Tickets"}</h2>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            Print {count === 1 ? "ticket" : "tickets"}
          </button>
          <Link href="/" className="btn btn-primary">
            Back to the event
          </Link>
        </div>
      </div>

      <ul className="mt-6 grid gap-6 xl:grid-cols-2">
        {order.attendees.map((a) => (
          <li key={a.id} className="break-inside-avoid">
            <Ticket attendee={a} origin={origin} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ticket({ attendee: a, origin }: { attendee: Attendee; origin: string }) {
  const ticket = TICKET_BY_ID[a.ticketTypeId];
  const virtual = ticket.attendance === "virtual";
  const day = a.day ? EVENT.days.find((d) => d.id === a.day) : null;
  const sessions = a.sessionIds.map((id) => SESSION_BY_ID[id]).filter(Boolean);
  const link = joinUrl(origin, a.ticketCode);
  const name = `${a.firstName} ${a.lastName}`;

  function downloadIcs() {
    const blob = new Blob([buildIcs(a, origin)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = icsFileName(a);
    document.body.appendChild(el);
    el.click();
    el.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <article className="overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-white" aria-labelledby={`t-${a.id}`}>
      <div className="on-dark flex items-center justify-between gap-4 bg-navy px-5 py-3 text-white">
        <p className="font-display text-xl font-semibold">{EVENT.shortName}</p>
        <p className="text-sm text-white/80">{virtual ? "Online" : `${EVENT.venue.name}, ${EVENT.venue.city}`}</p>
      </div>
      <div className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:p-6">
        <div className="justify-self-start">
          {virtual ? (
            <div className="flex h-[176px] w-[176px] flex-col items-center justify-center gap-2 rounded-[var(--radius-btn)] bg-band text-center">
              <Icon name="stream" size={40} className="text-green-ink" />
              <span className="px-3 text-sm">Join online, no badge needed</span>
            </div>
          ) : (
            <QrCode value={a.ticketCode} label={`QR code for ticket ${a.ticketCode}, ${name}`} />
          )}
          <p className="tabular mt-2 text-center font-medium tracking-wider text-ink">{a.ticketCode}</p>
        </div>

        <div className="min-w-0">
          <h3 id={`t-${a.id}`} className="text-[30px]">
            {name}
          </h3>
          <p className="text-[15px]">{a.organization}</p>
          <p className="mt-3 font-medium text-ink">
            {ticket.name}
            {day ? `, ${day.label}` : ""}
          </p>
          {a.boothStaff && <p className="text-[15px]">Second badge: {a.boothStaff}</p>}
          {ticket.id !== "booth" && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-[15px]">
              <Icon name="award" size={16} className="text-muted" />
              Up to {credits(creditsFor(a))}
            </p>
          )}

          {sessions.length > 0 && (
            <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              {sessions.map((s) => (
                <li key={s.id}>
                  <span className="tabular font-medium text-ink">{s.code}</span>{" "}
                  {EVENT.days.find((d) => d.id === s.day)?.short}, {clock(s.start)}, {virtual ? "streamed" : s.room}
                </li>
              ))}
            </ul>
          )}

          {virtual && (
            <div className="mt-4 rounded-[var(--radius-btn)] bg-green-soft px-4 py-3">
              <p className="text-sm font-medium text-ink">Your join link</p>
              <a className="link break-all text-[15px]" href={link}>
                {link.replace(/^https?:\/\//, "")}
              </a>
              <p className="mt-1 text-sm">It&apos;s personal: watch time on this link counts toward your credits.</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <button type="button" className="btn btn-ghost" onClick={downloadIcs}>
              <Icon name="calendar" />
              Add to calendar
              <span className="sr-only"> for {name} (.ics file)</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
