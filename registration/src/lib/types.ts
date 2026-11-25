/**
 * 5by5 Register data model.
 * All money is held in integer cents (CAD) so pricing and tax never drift.
 */

export type DayId = "thu" | "fri" | "sat";

export interface EventDay {
  id: DayId;
  /** ISO date, local to Saskatoon (America/Regina, no DST). */
  date: string;
  label: string;
  short: string;
}

export interface EventInfo {
  id: string;
  name: string;
  shortName: string;
  theme: string;
  organizer: { name: string; acronym: string; website: string };
  summary: string;
  venue: { name: string; address: string; city: string; province: string; postal: string };
  timezone: string;
  days: EventDay[];
  /** Registration closes at this ISO instant. */
  registrationCloses: string;
  /** Early rate ends at this ISO instant. */
  earlyRateEnds: string;
  streamProvider: string;
  creditBody: string;
  creditCap: number;
}

export type TicketTypeId = "full" | "day" | "virtual" | "student" | "booth";

export interface TicketType {
  id: TicketTypeId;
  name: string;
  description: string;
  priceCents: number;
  capacity: number;
  attendance: "in-person" | "virtual";
  /** "all" covers every day; "one" means the attendee picks a single day. */
  days: "all" | "one";
  /** Which sessions this ticket can book into. */
  sessionAccess: "all" | "streamed" | "none";
  /** Extra details the form must collect for this ticket. */
  requires: Array<"licence" | "student-id" | "company">;
  includes: string[];
}

export type SessionKind = "plenary" | "workshop" | "session" | "agm";

export interface Session {
  id: string;
  code: string;
  title: string;
  speaker: string;
  speakerRole: string;
  day: DayId;
  /** 24h local time, "HH:MM". */
  start: string;
  end: string;
  room: string;
  kind: SessionKind;
  track: "Clinical" | "Practice" | "Public health" | "Association";
  /** Continuing-education credits for attending in full. */
  credits: number;
  /** Seats for booked sessions; null for plenaries that everyone attends. */
  capacity: number | null;
  /** Streamed sessions are open to virtual passes. */
  streamed: boolean;
  /** Materials or lab fee, if any. */
  feeCents: number;
}

export type PromoKind = "percent" | "fixed";

export interface PromoCode {
  code: string;
  label: string;
  kind: PromoKind;
  /** Percent (0-100) or cents off each eligible ticket. */
  value: number;
  appliesTo: TicketTypeId[];
  maxUses: number | null;
  /** Uses recorded before this demo session (orders outside the seed). */
  priorUses: number;
  validUntil: string | null;
}

export interface Attendee {
  id: string;
  /** Printed on the QR ticket, also typed in at the desk as a fallback. */
  ticketCode: string;
  firstName: string;
  lastName: string;
  email: string;
  organization: string;
  profession: string;
  city: string;
  ticketTypeId: TicketTypeId;
  /** Only for single-day passes. */
  day: DayId | null;
  sessionIds: string[];
  licenceNumber: string;
  studentId: string;
  dietary: string;
  accessibility: string;
  /** Exhibitor booths: second staff badge name. */
  boothStaff: string;
}

export interface Purchaser {
  name: string;
  email: string;
  phone: string;
  organization: string;
}

export interface PriceLine {
  attendeeId: string;
  label: string;
  ticketCents: number;
  feesCents: number;
  discountCents: number;
}

export interface PriceBreakdown {
  lines: PriceLine[];
  subtotalCents: number;
  discountCents: number;
  discountLabel: string | null;
  taxableCents: number;
  gstCents: number;
  pstCents: number;
  totalCents: number;
}

export interface Order {
  id: string;
  reference: string;
  createdAt: string;
  purchaser: Purchaser;
  attendees: Attendee[];
  promoCode: string | null;
  pricing: PriceBreakdown;
  payment: { method: "demo-card" | "invoice"; last4: string | null; status: "paid" | "invoiced" };
  source: "seed" | "local";
}

export interface CheckInEvent {
  ticketCode: string;
  day: DayId;
  action: "in" | "undo";
  at: string;
  station: string;
}
