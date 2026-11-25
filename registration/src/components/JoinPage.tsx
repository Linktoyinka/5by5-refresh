"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EVENT } from "@/data/event";
import { SESSIONS } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import { normaliseTicketCode } from "@/lib/codes";
import { clock, credits } from "@/lib/format";
import { useLocalOrders } from "@/lib/store";
import { Icon } from "./Icon";

/** The page a virtual pass's join link opens. Before the event it shows the stream schedule. */
export function JoinPage() {
  const local = useLocalOrders();
  const [code, setCode] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setCode(normaliseTicketCode(new URLSearchParams(window.location.search).get("t") ?? ""));
  }, []);

  if (code === undefined) return <p className="py-10 text-muted">Checking your link&hellip;</p>;
  const attendee = code ? local.flatMap((o) => o.attendees).find((a) => a.ticketCode === code) : undefined;

  if (!attendee || TICKET_BY_ID[attendee.ticketTypeId].attendance !== "virtual") {
    return (
      <div className="max-w-xl py-6">
        <h1 className="text-[38px] sm:text-[46px]">This join link isn&apos;t active</h1>
        <p className="mt-3">
          Join links belong to virtual passes registered on this device. Check the link in your ticket, or register for a
          virtual pass.
        </p>
        <Link href="/register?pass=virtual" className="btn btn-primary mt-6">
          Get a virtual pass
        </Link>
      </div>
    );
  }

  const streamed = SESSIONS.filter(
    (s) => s.streamed && (s.kind === "plenary" || s.kind === "agm" || attendee.sessionIds.includes(s.id)),
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
      <div>
        <p className="text-[15px] text-muted">
          {EVENT.shortName}, streamed by {EVENT.streamProvider}
        </p>
        <h1 className="mt-1 text-[38px] sm:text-[46px]">Welcome, {attendee.firstName}</h1>
        <div className="on-dark mt-6 flex aspect-video flex-col items-center justify-center gap-3 rounded-[var(--radius-panel)] bg-navy px-6 text-center text-white">
          <Icon name="stream" size={44} className="text-green" />
          <p className="font-display text-2xl font-semibold">The stream opens Thursday 22 April at 8:15 am</p>
          <p className="max-w-md text-white/75">
            Keep this page bookmarked. The player, live captions and speaker questions appear here when the first plenary
            starts.
          </p>
        </div>
        <p className="mt-4 text-[15px]">
          Signed in with ticket <span className="tabular font-medium text-ink">{attendee.ticketCode}</span>. Credits
          count from watch time on this link, so please don&apos;t share it.
        </p>
      </div>

      <section aria-labelledby="your-stream">
        <h2 id="your-stream" className="text-[28px]">
          Your streamed sessions
        </h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {streamed.map((s) => (
            <li key={s.id} className="py-3">
              <p className="text-sm text-muted">
                {EVENT.days.find((d) => d.id === s.day)?.label}, {clock(s.start)}
              </p>
              <p className="font-medium leading-snug text-ink">
                <span className="tabular">{s.code}</span> {s.title}
              </p>
              {s.credits > 0 && <p className="text-sm">{credits(s.credits)}</p>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
