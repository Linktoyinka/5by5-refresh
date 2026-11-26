import { EVENT } from "@/data/event";
import { BOOKABLE, SESSION_BY_ID, SESSIONS } from "@/data/sessions";
import { TICKET_BY_ID, TICKETS } from "@/data/tickets";
import { sessionBooked, ticketsSold } from "@/lib/capacity";
import type { DayId, Order, Purchaser, Session, TicketTypeId } from "@/lib/types";

/** One attendee while the form is being filled in. */
export interface DraftAttendee {
  id: string;
  ticketTypeId: TicketTypeId | null;
  day: DayId | null;
  firstName: string;
  lastName: string;
  email: string;
  organization: string;
  profession: string;
  licenceNumber: string;
  studentId: string;
  boothStaff: string;
  dietary: string;
  accessibility: string;
  sessionIds: string[];
}

export interface Draft {
  version: 1;
  step: number;
  attendees: DraftAttendee[];
  purchaser: Purchaser;
  purchaserIsFirst: boolean;
  promoCode: string | null;
  updatedAt: string | null;
}

export type Errors = Record<string, string>;

export const MAX_ATTENDEES = 12;
export const STEPS = ["Attendees", "Sessions", "Review"] as const;

export const PROFESSION_OPTIONS = [
  "Registered dental hygienist",
  "Dental therapist",
  "Certified dental assistant",
  "Dentist",
  "Practice manager",
  "Other oral health professional",
];

let idCounter = 0;
export function newAttendee(from?: Partial<DraftAttendee>): DraftAttendee {
  idCounter += 1;
  return {
    id: `d${Date.now().toString(36)}${idCounter}`,
    ticketTypeId: null,
    day: null,
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    profession: "",
    licenceNumber: "",
    studentId: "",
    boothStaff: "",
    dietary: "",
    accessibility: "",
    sessionIds: [],
    ...from,
  };
}

/** `firstId` gives the first attendee a fixed id, so the server-rendered form matches the first client render. */
export function emptyDraft(firstId?: string): Draft {
  return {
    version: 1,
    step: 0,
    attendees: [newAttendee(firstId ? { id: firstId } : undefined)],
    purchaser: { name: "", email: "", phone: "", organization: "" },
    purchaserIsFirst: true,
    promoCode: null,
    updatedAt: null,
  };
}

/** Field ids are shared by the inputs and the error summary links. */
export const fieldId = (attendeeId: string, field: string) => `${attendeeId}-${field}`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LICENCE = /^[A-Z]{2,4}-?\d{4,6}$/i;
const PHONE = /^\+?1?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;

export const displayName = (a: Pick<DraftAttendee, "firstName" | "lastName">, index: number) =>
  `${a.firstName} ${a.lastName}`.trim() || `Attendee ${index + 1}`;

// ---------- Capacity, counting this draft as well as saved orders ----------

/** Places left for a pass, not counting the given attendee. */
export function ticketPlacesLeft(ticketId: TicketTypeId, orders: Order[], draft: Draft, exceptId?: string): number {
  const inDraft = draft.attendees.filter((a) => a.ticketTypeId === ticketId && a.id !== exceptId).length;
  return TICKET_BY_ID[ticketId].capacity - ticketsSold(orders, ticketId) - inDraft;
}

/** Seats left in a session, not counting the given attendee. Null for unlimited sessions. */
export function sessionSeatsLeft(sessionId: string, orders: Order[], draft: Draft, exceptId?: string): number | null {
  const s = SESSION_BY_ID[sessionId];
  if (!s || s.capacity === null) return null;
  const inDraft = draft.attendees.filter(
    (a) =>
      a.id !== exceptId &&
      a.sessionIds.includes(sessionId) &&
      a.ticketTypeId !== null &&
      TICKET_BY_ID[a.ticketTypeId].attendance === "in-person",
  ).length;
  return s.capacity - sessionBooked(orders, sessionId) - inDraft;
}

// ---------- Sessions ----------

export function overlaps(a: Session, b: Session): boolean {
  return a.day === b.day && a.start < b.end && b.start < a.end;
}

/** Bookable sessions a pass can choose from. */
export function sessionsFor(ticketId: TicketTypeId | null, day: DayId | null): Session[] {
  if (!ticketId) return [];
  const t = TICKET_BY_ID[ticketId];
  if (t.sessionAccess === "none") return [];
  return BOOKABLE.filter((s) => (t.days === "one" ? s.day === day : true) && (t.sessionAccess === "all" || s.streamed));
}

/** Plenaries and the AGM that come with a pass. */
export function includedFor(ticketId: TicketTypeId | null, day: DayId | null): Session[] {
  if (!ticketId) return [];
  const t = TICKET_BY_ID[ticketId];
  if (t.sessionAccess === "none") return [];
  return SESSIONS.filter(
    (s) => (s.kind === "plenary" || s.kind === "agm") && (t.days === "one" ? s.day === day : true) && (t.sessionAccess === "all" || s.streamed),
  );
}

/** Groups bookable sessions that run at the same time, so the form can offer one choice per time. */
export function timeSlots(sessions: Session[]): Array<{ key: string; day: DayId; start: string; sessions: Session[] }> {
  const slots: Array<{ key: string; day: DayId; start: string; sessions: Session[] }> = [];
  for (const s of sessions) {
    const slot = slots.find((x) => x.sessions.some((o) => overlaps(o, s)));
    if (slot) slot.sessions.push(s);
    else slots.push({ key: `${s.day}-${s.start}`, day: s.day, start: s.start, sessions: [s] });
  }
  return slots;
}

/** Credits an attendee would earn: included sessions plus booked ones, up to the annual cap. */
export function creditsFor(a: Pick<DraftAttendee, "ticketTypeId" | "day" | "sessionIds">): number {
  const included = includedFor(a.ticketTypeId, a.day).reduce((s, x) => s + x.credits, 0);
  const booked = a.sessionIds.reduce((s, id) => s + (SESSION_BY_ID[id]?.credits ?? 0), 0);
  return Math.min(EVENT.creditCap, included + booked);
}

/** Drops sessions a pass can no longer book (after a pass or day change). */
export function pruneSessions(a: DraftAttendee): DraftAttendee {
  const allowed = new Set(sessionsFor(a.ticketTypeId, a.day).map((s) => s.id));
  const sessionIds = a.sessionIds.filter((id) => allowed.has(id));
  return sessionIds.length === a.sessionIds.length ? a : { ...a, sessionIds };
}

// ---------- Validation, one function per step ----------

export function validateAttendees(draft: Draft, orders: Order[]): Errors {
  const errors: Errors = {};
  const emails = new Map<string, number>();
  draft.attendees.forEach((a, i) => {
    const f = (field: string) => fieldId(a.id, field);
    const who = a.firstName.trim() || a.lastName.trim() ? displayName(a, i) : `attendee ${i + 1}`;
    const Who = who[0].toUpperCase() + who.slice(1);
    if (!a.ticketTypeId) {
      errors[f("ticket")] = `Choose a pass for ${who}.`;
    } else {
      const t = TICKET_BY_ID[a.ticketTypeId];
      if (ticketPlacesLeft(a.ticketTypeId, orders, draft, a.id) <= 0) {
        errors[f("ticket")] = `${t.name} is sold out. Choose another pass for ${who}.`;
      }
      if (t.days === "one" && !a.day) errors[f("day")] = `Choose which day ${who} is attending.`;
      if (t.requires.includes("licence") && a.profession !== "Practice manager" && !a.profession.startsWith("Other")) {
        if (!a.licenceNumber.trim()) errors[f("licenceNumber")] = `Enter a licence number for ${who}, for example RDH-04821.`;
        else if (!LICENCE.test(a.licenceNumber.trim())) errors[f("licenceNumber")] = `Licence numbers look like RDH-04821. Check ${who}'s number.`;
      }
      if (t.requires.includes("student-id") && !a.studentId.trim()) errors[f("studentId")] = `Enter ${who}'s student ID.`;
      if (t.requires.includes("licence") && !a.profession) errors[f("profession")] = `Choose ${who}'s profession.`;
    }
    if (!a.firstName.trim()) errors[f("firstName")] = `Enter a first name for attendee ${i + 1}.`;
    if (!a.lastName.trim()) errors[f("lastName")] = `Enter a last name for attendee ${i + 1}.`;
    const email = a.email.trim().toLowerCase();
    if (!email) errors[f("email")] = `Enter an email for ${who}. Their ticket is sent there.`;
    else if (!EMAIL.test(email)) errors[f("email")] = `Enter ${who}'s email like name@clinic.ca.`;
    else if (emails.has(email)) errors[f("email")] = `${Who} has the same email as attendee ${(emails.get(email) ?? 0) + 1}. Each ticket needs its own email.`;
    else emails.set(email, i);
    if (!a.organization.trim()) {
      errors[f("organization")] =
        a.ticketTypeId === "booth" ? `Enter the exhibiting company.` : a.ticketTypeId === "student" ? `Enter ${who}'s school and program.` : `Enter ${who}'s clinic or organization.`;
    }
  });
  // List errors in the order the fields appear on screen.
  const ORDER = ["ticket", "day", "firstName", "lastName", "email", "organization", "profession", "licenceNumber", "studentId"];
  const rank = (key: string) => {
    const i = draft.attendees.findIndex((a) => key.startsWith(`${a.id}-`));
    return i * 100 + ORDER.indexOf(key.slice(draft.attendees[i]?.id.length + 1));
  };
  return Object.fromEntries(Object.entries(errors).sort(([x], [y]) => rank(x) - rank(y)));
}

export function validateSessions(draft: Draft, orders: Order[]): Errors {
  const errors: Errors = {};
  draft.attendees.forEach((a, i) => {
    const chosen = a.sessionIds.map((id) => SESSION_BY_ID[id]).filter(Boolean);
    const inPerson = a.ticketTypeId !== null && TICKET_BY_ID[a.ticketTypeId].attendance === "in-person";
    for (const s of chosen) {
      const clash = chosen.find((o) => o.id !== s.id && overlaps(o, s));
      if (clash) errors[fieldId(a.id, `slot-${s.day}-${s.start}`)] = `${displayName(a, i)} has two sessions at the same time: ${clash.code} and ${s.code}.`;
      if (inPerson) {
        const left = sessionSeatsLeft(s.id, orders, draft, a.id);
        if (left !== null && left <= 0) {
          errors[fieldId(a.id, `slot-${s.day}-${s.start}`)] = `${s.code} filled up. Choose another session for ${displayName(a, i)}.`;
        }
      }
    }
  });
  return errors;
}

export function validatePurchaser(draft: Draft): Errors {
  const errors: Errors = {};
  if (draft.purchaserIsFirst) return errors;
  const p = draft.purchaser;
  if (!p.name.trim()) errors["purchaser-name"] = "Enter the name of the person paying.";
  if (!p.email.trim()) errors["purchaser-email"] = "Enter an email for the receipt.";
  else if (!EMAIL.test(p.email.trim())) errors["purchaser-email"] = "Enter the receipt email like name@clinic.ca.";
  if (p.phone.trim() && !PHONE.test(p.phone.trim())) errors["purchaser-phone"] = "Enter a 10-digit phone number, like 306-555-0142.";
  return errors;
}

export function validateStep(step: number, draft: Draft, orders: Order[]): Errors {
  if (step === 0) return validateAttendees(draft, orders);
  if (step === 1) return validateSessions(draft, orders);
  return { ...validateAttendees(draft, orders), ...validateSessions(draft, orders), ...validatePurchaser(draft) };
}

/** The purchaser on the order: the first attendee unless someone else is paying. */
export function resolvePurchaser(draft: Draft): Purchaser {
  if (!draft.purchaserIsFirst) return draft.purchaser;
  const a = draft.attendees[0];
  return { name: `${a.firstName} ${a.lastName}`.trim(), email: a.email.trim(), phone: draft.purchaser.phone, organization: a.organization };
}

export const ticketOptions = TICKETS;
