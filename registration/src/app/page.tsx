import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { Programme } from "@/components/Programme";
import { EVENT } from "@/data/event";
import { SEED_ORDERS } from "@/data/seed-orders";
import { SESSIONS } from "@/data/sessions";
import { TICKETS } from "@/data/tickets";
import { sessionSeats, ticketSeats } from "@/lib/capacity";
import { price } from "@/lib/format";

export default function EventPage() {
  const seats = Object.fromEntries(SESSIONS.map((s) => [s.id, sessionSeats(SEED_ORDERS, s.id)]));
  const facts: Array<{ icon: IconName; term: string; detail: React.ReactNode }> = [
    { icon: "calendar", term: "When", detail: "Thursday 22 to Saturday 24 April 2027" },
    {
      icon: "pin",
      term: "Where",
      detail: `${EVENT.venue.name}, ${EVENT.venue.address}, ${EVENT.venue.city}`,
    },
    { icon: "stream", term: "Online", detail: `Main-theatre sessions streamed by ${EVENT.streamProvider}` },
    { icon: "award", term: "Credits", detail: `Up to ${EVENT.creditCap} continuing-education credits` },
  ];

  return (
    <>
      <section className="on-dark bg-navy text-white" aria-labelledby="event-title">
        <div className="wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="text-[15px] text-green">{EVENT.organizer.name}</p>
            <h1 id="event-title" className="mt-3 text-[42px] text-white sm:text-[56px] lg:text-[64px]">
              {EVENT.name}
            </h1>
            <p className="mt-3 font-display text-2xl font-semibold text-white/85">{EVENT.theme}</p>
            <div className="rule mt-6" />
            <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/80">{EVENT.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn btn-accent">
                Register now
                <Icon name="arrow" />
              </Link>
              <a href="#programme" className="btn btn-ghost-dark">
                See the programme
              </a>
            </div>
          </div>

          <div className="border-t border-white/15 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <dl className="grid gap-5">
              {facts.map((f) => (
                <div key={f.term}>
                  <dt className="flex items-center gap-3 font-medium text-white">
                    <Icon name={f.icon} size={22} className="shrink-0 text-green" />
                    {f.term}
                  </dt>
                  <dd className="pl-[34px] text-white/75">{f.detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-white/65">
              Registration closes Friday 9 April. Early rates until 31 January.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="tickets-title">
        <div className="wrap">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h2 id="tickets-title" className="text-[38px] sm:text-[46px]">
                Passes
              </h2>
              <p className="mt-2 max-w-2xl">
                Register yourself or your whole clinic in one order. Groups of five or more get 10% off passes
                automatically.
              </p>
            </div>
            <Link href="/register" className="btn btn-primary justify-self-start">
              Start registration
            </Link>
          </div>

          <ul className="mt-10 border-t border-line">
            {TICKETS.map((t) => {
              const s = ticketSeats(SEED_ORDERS, t.id);
              return (
                <li
                  key={t.id}
                  className="grid gap-x-8 gap-y-3 border-b border-line py-6 md:grid-cols-[minmax(0,1fr)_140px_220px_auto] md:items-center"
                >
                  <div>
                    <h3 className="font-sans text-lg font-medium">{t.name}</h3>
                    <p className="mt-1 max-w-xl text-[15px]">{t.description}</p>
                  </div>
                  <p className="tabular font-display text-[30px] font-semibold leading-none text-ink">
                    {price(t.priceCents)}
                    <span className="ml-1 font-sans text-sm font-normal text-muted">
                      {t.id === "booth" ? "per booth" : "per person"}
                    </span>
                  </p>
                  <div>
                    <div className="meter" data-status={s.status} aria-hidden="true">
                      <span style={{ width: `${(s.taken / s.capacity) * 100}%` }} />
                    </div>
                    <p
                      className={`tabular mt-1.5 text-sm ${
                        s.status === "low" ? "font-medium text-amber" : s.status === "full" ? "font-medium text-red" : "text-muted"
                      }`}
                    >
                      {s.status === "full"
                        ? "Sold out"
                        : `${s.remaining} of ${s.capacity} ${t.id === "booth" ? "booths" : "places"} left`}
                    </p>
                  </div>
                  <Link
                    href={`/register?pass=${t.id}`}
                    className="btn btn-ghost justify-self-start"
                    aria-label={`Choose ${t.name}`}
                    aria-disabled={s.status === "full" || undefined}
                  >
                    Choose
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="programme" className="scroll-mt-4 bg-band py-14 md:py-20" aria-labelledby="programme-title">
        <div className="wrap">
          <h2 id="programme-title" className="text-[38px] sm:text-[46px]">
            Programme
          </h2>
          <p className="mt-2 max-w-2xl">
            Plenaries and the AGM are included with every pass. Sessions and hands-on workshops are booked when you
            register, and each one counts toward your credits.
          </p>
          <div className="mt-8 rounded-[var(--radius-panel)] bg-white px-4 pb-2 sm:px-8">
            <Programme days={EVENT.days} sessions={SESSIONS} seats={seats} />
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="practical-title">
        <div className="wrap">
          <h2 id="practical-title" className="text-[38px] sm:text-[46px]">
            On the day
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
            <div>
              <h3 className="flex items-center gap-2 font-sans text-lg font-medium">
                <Icon name="scan" size={20} className="text-green-ink" />
                In the room
              </h3>
              <p className="mt-3">
                The registration desk in the TCU Place lobby opens at 7:30 am on Thursday. Show the QR code on your
                ticket, on your phone or printed, and your badge prints while you wait. Paid parking is underneath the
                building off 22nd Street.
              </p>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-sans text-lg font-medium">
                <Icon name="monitor" size={20} className="text-green-ink" />
                Online
              </h3>
              <p className="mt-3">
                Virtual pass holders get a personal join link instead of a badge. Credits for streamed sessions are
                based on watch time, so there is no sign-in sheet to send back. Replays stay up for 60 days.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
