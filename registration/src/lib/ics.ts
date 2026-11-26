import { EVENT } from "@/data/event";
import { SESSION_BY_ID } from "@/data/sessions";
import { TICKET_BY_ID } from "@/data/tickets";
import { includedFor } from "@/lib/registration";
import type { Attendee, DayId, Session } from "@/lib/types";

/**
 * iCalendar (RFC 5545) file for one attendee: one entry per conference day
 * plus each session they booked. Saskatchewan stays on UTC-6 all year, so
 * local times convert to UTC with a fixed offset and no VTIMEZONE block.
 */
const OFFSET_HOURS = 6;

export function utcStamp(date: string, hhmm: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, h + OFFSET_HOURS, min));
  return t.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 octets are folded with CRLF + space. */
export function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    if (bytes + size > 75) {
      out.push(current);
      current = " ";
      bytes = 1;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n");
}

const DAY_HOURS: Record<DayId, [string, string]> = { thu: ["08:30", "17:30"], fri: ["08:30", "17:30"], sat: ["08:30", "14:30"] };

export function joinUrl(origin: string, ticketCode: string): string {
  return `${origin}/join?t=${encodeURIComponent(ticketCode)}`;
}

export function buildIcs(attendee: Attendee, origin: string, stamp = new Date()): string {
  const ticket = TICKET_BY_ID[attendee.ticketTypeId];
  const virtual = ticket.attendance === "virtual";
  const venue = `${EVENT.venue.name}, ${EVENT.venue.address}, ${EVENT.venue.city} ${EVENT.venue.province} ${EVENT.venue.postal}`;
  const location = virtual ? `Online: ${joinUrl(origin, attendee.ticketCode)}` : venue;
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const days = EVENT.days.filter((d) => (ticket.days === "one" ? d.id === attendee.day : ticket.id === "booth" ? d.id !== "sat" : true));

  const events: string[][] = [];
  for (const d of days) {
    const [start, end] = DAY_HOURS[d.id];
    events.push([
      `UID:${attendee.ticketCode}-${d.id}@register.5by5.ca`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${utcStamp(d.date, start)}`,
      `DTEND:${utcStamp(d.date, end)}`,
      `SUMMARY:${escapeText(`${EVENT.shortName}, ${d.label}`)}`,
      `LOCATION:${escapeText(location)}`,
      `DESCRIPTION:${escapeText(
        `${ticket.name} for ${attendee.firstName} ${attendee.lastName}. Ticket ${attendee.ticketCode}.` +
          (virtual ? ` Join link: ${joinUrl(origin, attendee.ticketCode)}` : " Show the QR code at the registration desk."),
      )}`,
    ]);
  }

  const sessions: Session[] = [...includedFor(attendee.ticketTypeId, attendee.day), ...attendee.sessionIds.map((id) => SESSION_BY_ID[id])]
    .filter(Boolean)
    .sort((a, b) => (EVENT.days.findIndex((d) => d.id === a.day) - EVENT.days.findIndex((d) => d.id === b.day)) || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  for (const s of sessions) {
    const date = EVENT.days.find((d) => d.id === s.day)!.date;
    events.push([
      `UID:${attendee.ticketCode}-${s.id}@register.5by5.ca`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${utcStamp(date, s.start)}`,
      `DTEND:${utcStamp(date, s.end)}`,
      `SUMMARY:${escapeText(`${s.code} ${s.title}`)}`,
      `LOCATION:${escapeText(virtual ? location : `${s.room}, ${EVENT.venue.name}`)}`,
      `DESCRIPTION:${escapeText(`${s.speaker}, ${s.speakerRole}. ${s.credits} credits.`)}`,
    ]);
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//5by5//Register//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(EVENT.shortName)}`,
    ...events.flatMap((e) => ["BEGIN:VEVENT", ...e, "END:VEVENT"]),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function icsFileName(a: Pick<Attendee, "firstName" | "lastName">): string {
  const slug = `${a.firstName}-${a.lastName}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
  return `saohp-2027-${slug}.ics`;
}
