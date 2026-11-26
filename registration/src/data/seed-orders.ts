import { seededRandom, ticketCodeFromNumber } from "@/lib/codes";
import { priceOrder } from "@/lib/pricing";
import type { Attendee, DayId, Order, PromoCode, Session, TicketTypeId } from "@/lib/types";
import { PROMOS } from "./promos";
import { BOOKABLE, SESSIONS } from "./sessions";
import { TICKET_BY_ID } from "./tickets";
import {
  ACCESS_NEEDS, CITIES, CLINIC_KINDS, CLINIC_STEMS, DIETARY, EXHIBITORS, FIRST_NAMES, LAST_NAMES, PROFESSIONS,
} from "./names";

/**
 * Registrations already in the system before this demo session, generated
 * from a fixed seed so every visitor sees the same numbers.
 */

const TARGET: Record<TicketTypeId, number> = { full: 312, day: 97, virtual: 241, student: 52, booth: 19 };
const DAY_SPLIT: Array<[DayId, number]> = [["thu", 41], ["fri", 38], ["sat", 18]];

/** Registrations open 14 Sep 2026; seed covers up to the day before the demo date. */
const OPEN = Date.parse("2026-09-14T09:00:00-06:00");
const LAST = Date.parse("2026-11-24T21:00:00-06:00");
/** Bumps: member newsletter (6 Oct) and a reminder email (18 Nov). */
const BUMPS = [Date.parse("2026-10-06T10:00:00-06:00"), Date.parse("2026-11-18T10:00:00-06:00")];

const rand = seededRandom(20270422);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
function weighted<T extends readonly [string, number, ...unknown[]]>(list: readonly T[]): T {
  const total = list.reduce((s, x) => s + x[1], 0);
  let r = rand() * total;
  for (const item of list) {
    r -= item[1];
    if (r <= 0) return item;
  }
  return list[list.length - 1];
}

function slug(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "");
}

function randomDate(): string {
  let t: number;
  const r = rand();
  if (r < 0.2) t = BUMPS[0] + rand() * 4 * 86400000;
  else if (r < 0.34) t = BUMPS[1] + rand() * 5 * 86400000;
  else if (r < 0.44) t = OPEN + rand() * 7 * 86400000;
  else t = OPEN + rand() * (LAST - OPEN);
  t = Math.min(t, LAST);
  return new Date(Math.round(t / 60000) * 60000).toISOString();
}

const overlaps = (a: Session, b: Session) => a.day === b.day && a.start < b.end && b.start < a.end;

/** Weighting makes hands-on workshops fill first, as they do in practice. */
const POPULARITY: Record<string, number> = {
  w101: 5, s102: 0.8, s103: 2, s104: 1.5, s105: 1.6, w106: 4, s107: 1.5,
  w201: 2.2, s202: 0.7, s203: 2, s204: 1.7, s205: 0.8, w206: 1.3, s207: 1.8, w302: 1.2,
};

/** How far each session sells before the demo date (hands-on workshops sell out first). */
const FILL: Record<string, number> = {
  w101: 1, s102: 0.71, s104: 0.9, w106: 1, w201: 0.938, s202: 0.56, s205: 0.79, w206: 0.8, w302: 0.917,
};

const booked: Record<string, number> = Object.fromEntries(BOOKABLE.map((s) => [s.id, 0]));

function chooseSessions(ticket: TicketTypeId, day: DayId | null): string[] {
  const t = TICKET_BY_ID[ticket];
  if (t.sessionAccess === "none") return [];
  const pool = BOOKABLE.filter((s) => (day ? s.day === day : true) && (t.sessionAccess === "all" || s.streamed));
  const chosen: Session[] = [];
  // Weighted shuffle with one key per session, so the result never depends on the engine's sort algorithm.
  const order = pool
    .map((s) => ({ s, key: Math.pow(rand(), 1 / POPULARITY[s.id]) }))
    .sort((x, y) => y.key - x.key)
    .map((x) => x.s);
  for (const s of order) {
    if (chosen.some((c) => overlaps(c, s))) continue;
    if (rand() > 0.68) continue;
    const inPerson = t.attendance === "in-person";
    if (inPerson && s.capacity !== null && booked[s.id] >= Math.floor(s.capacity * (FILL[s.id] ?? 1))) continue;
    if (inPerson) booked[s.id] += 1;
    chosen.push(s);
  }
  const dayIndex = { thu: 0, fri: 1, sat: 2 };
  return chosen
    // Plain string comparison: "HH:MM" sorts correctly, and localeCompare is slow in a loop this size.
    .sort((a, b) => dayIndex[a.day] - dayIndex[b.day] || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0))
    .map((s) => s.id);
}

let codeCounter = 0;
function nextCode(): string {
  codeCounter += 1;
  // Spread codes over the space so they look random but never collide.
  return ticketCodeFromNumber((codeCounter * 2654435761) % 32 ** 7);
}

interface Clinic { name: string; city: string; domain: string }
function makeClinic(): Clinic {
  const city = weighted(CITIES)[0];
  const name = `${pick(CLINIC_STEMS)} ${pick(CLINIC_KINDS)}`;
  return { name, city, domain: `${slug(name)}.example` };
}

let licenceCounter = 2140;
function makeAttendee(ticket: TicketTypeId, clinic: Clinic, day: DayId | null, given?: [string, string]): Attendee {
  const first = given?.[0] ?? pick(FIRST_NAMES);
  const last = given?.[1] ?? pick(LAST_NAMES);
  const isStudent = ticket === "student";
  const isBooth = ticket === "booth";
  const prof = isStudent
    ? (["Dental hygiene student", 1, "STU"] as const)
    : isBooth
      ? (["Exhibitor", 1, "EXH"] as const)
      : weighted(PROFESSIONS);
  licenceCounter += 7 + Math.floor(rand() * 40);
  return {
    id: `a-${codeCounter + 1}`,
    ticketCode: nextCode(),
    firstName: first,
    lastName: last,
    email: `${slug(first)}.${slug(last)}@${clinic.domain}`,
    organization: isStudent ? `Dental hygiene program, year ${rand() < 0.55 ? 2 : 1}` : clinic.name,
    profession: prof[0],
    city: clinic.city,
    ticketTypeId: ticket,
    day,
    sessionIds: chooseSessions(ticket, day),
    licenceNumber: isStudent || isBooth || prof[2] === "PM" ? "" : `${prof[2]}-${String(licenceCounter).padStart(5, "0")}`,
    studentId: isStudent ? `S${200000 + Math.floor(rand() * 99999)}` : "",
    dietary: rand() < 0.14 ? pick(DIETARY) : "",
    accessibility: rand() < 0.03 ? pick(ACCESS_NEEDS) : "",
    boothStaff: isBooth ? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}` : "",
  };
}

function buildSeed(): Order[] {
  const remaining: Record<TicketTypeId, number> = { ...TARGET };
  const dayRemaining = new Map<DayId, number>(DAY_SPLIT);
  const drafts: Array<{ attendees: Attendee[]; promo: PromoCode | null; createdAt: string; purchaser?: string }> = [];
  const promo = (code: string) => PROMOS.find((p) => p.code === code) ?? null;

  // Speakers registered with the speaker code: 16 here plus 2 recorded elsewhere fills SPEAKER (18 of 18).
  const speakers = [...new Set(SESSIONS.map((s) => s.speaker))]
    .filter((n) => !n.includes("Board"))
    .slice(0, 16);
  for (const name of speakers) {
    const clean = name.replace(/^Dr\.\s*/, "").replace(/,.*$/, "");
    const parts = clean.split(" ");
    const given: [string, string] = [parts[0], parts.slice(1).join(" ")];
    const a = makeAttendee("full", { name: "Speaker", city: "Saskatoon", domain: "speakers.example" }, null, given);
    a.organization = "Conference faculty";
    a.profession = name.startsWith("Dr.") ? "Dentist" : name.includes("RDH") ? "Registered dental hygienist" : name.includes("RDT") ? "Dental therapist" : "Consultant";
    remaining.full -= 1;
    drafts.push({ attendees: [a], promo: promo("SPEAKER"), createdAt: randomDate() });
  }

  // Exhibitor booths, one per order.
  for (let i = 0; i < TARGET.booth; i++) {
    const company = EXHIBITORS[i];
    const clinic = { name: company, city: weighted(CITIES)[0], domain: `${slug(company)}.example` };
    remaining.booth -= 1;
    drafts.push({ attendees: [makeAttendee("booth", clinic, null)], promo: i % 4 === 1 ? promo("EXPO10") : null, createdAt: randomDate() });
  }

  const pool: TicketTypeId[] = ["full", "day", "virtual", "student"];
  while (pool.some((t) => remaining[t] > 0)) {
    const r = rand();
    const size = r < 0.62 ? 1 : r < 0.82 ? 2 : r < 0.91 ? 3 : r < 0.95 ? 4 : 5 + Math.floor(rand() * 4);
    const clinic = makeClinic();
    const attendees: Attendee[] = [];
    const base = (() => {
      const open = pool.filter((t) => remaining[t] > 0);
      const weights: Record<TicketTypeId, number> = { full: 5, day: 1.6, virtual: 3.8, student: 0.9, booth: 0 };
      const total = open.reduce((s, t) => s + weights[t] * remaining[t], 0);
      let x = rand() * total;
      for (const t of open) {
        x -= weights[t] * remaining[t];
        if (x <= 0) return t;
      }
      return open[open.length - 1];
    })();
    for (let i = 0; i < size; i++) {
      // Groups are mostly one ticket type; some clinics send one person in person and the rest online.
      let t: TicketTypeId = i > 0 && rand() < 0.2 ? (base === "virtual" ? "full" : "virtual") : base;
      if (remaining[t] <= 0) t = base;
      if (remaining[t] <= 0) break;
      let day: DayId | null = null;
      if (t === "day") {
        const open = DAY_SPLIT.filter(([d]) => (dayRemaining.get(d) ?? 0) > 0);
        day = open.length ? open[Math.floor(rand() * open.length)][0] : "thu";
        dayRemaining.set(day, (dayRemaining.get(day) ?? 1) - 1);
      }
      remaining[t] -= 1;
      attendees.push(makeAttendee(t, clinic, day));
    }
    if (!attendees.length) continue;
    const createdAt = randomDate();
    const types = new Set(attendees.map((a) => a.ticketTypeId));
    let p: PromoCode | null = null;
    const roll = rand();
    if (createdAt < "2026-11-15T23:59" && roll < 0.05 && !types.has("student")) p = promo("FALLSUMMIT");
    else if ((types.has("full") || types.has("day")) && roll < 0.3) p = promo("MEMBER27");
    else if (types.has("full") && roll < 0.36 && /Meadow Lake|La Ronge|Nipawin|Lloydminster|Prince Albert|Melfort/.test(clinic.city)) p = promo("NORTH75");
    else if (types.has("virtual") && roll < 0.42) p = promo("STREAM20");
    drafts.push({ attendees, promo: p, createdAt, purchaser: size >= 3 ? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}` : undefined });
  }

  drafts.sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  return drafts.map((d, i): Order => {
    const lead = d.attendees[0];
    const purchaserName = d.purchaser ?? `${lead.firstName} ${lead.lastName}`;
    const [pf, ...pl] = purchaserName.split(" ");
    const domain = lead.email.split("@")[1];
    const pricing = priceOrder(d.attendees, d.promo);
    const invoiced = d.attendees.length >= 4 || lead.ticketTypeId === "booth" ? rand() < 0.5 : false;
    return {
      id: `o-${i + 1}`,
      reference: `R27-${String(1001 + i)}`,
      createdAt: d.createdAt,
      purchaser: {
        name: purchaserName,
        email: d.purchaser ? `${slug(pf)}.${slug(pl.join(""))}@${domain}` : lead.email,
        phone: `306-555-01${String(Math.floor(rand() * 100)).padStart(2, "0")}`,
        organization: lead.organization,
      },
      attendees: d.attendees,
      promoCode: pricing.discountLabel?.startsWith("Promo") ? (d.promo?.code ?? null) : null,
      pricing,
      payment: invoiced
        ? { method: "invoice", last4: null, status: "invoiced" }
        : { method: "demo-card", last4: String(1000 + Math.floor(rand() * 9000)), status: "paid" },
      source: "seed",
    };
  });
}

let cache: Order[] | null = null;

/**
 * Built on first use rather than at import, so a page that only links to the
 * desk (and prefetches its code) doesn't pay to generate 700 attendees.
 */
export function getSeedOrders(): Order[] {
  if (!cache) cache = buildSeed();
  return cache;
}
