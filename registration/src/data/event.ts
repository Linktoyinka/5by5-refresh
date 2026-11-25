import type { EventInfo } from "@/lib/types";

/** Sample event. The association is fictional; the venue is a real Saskatoon convention centre. */
export const EVENT: EventInfo = {
  id: "saohp-2027",
  name: "SAOHP 2027 Annual Conference and AGM",
  shortName: "SAOHP 2027",
  theme: "Chairside to community",
  organizer: {
    name: "Saskatchewan Association of Oral Health Professionals",
    acronym: "SAOHP",
    website: "https://5by5.ca/virtual-and-hybrid-events/",
  },
  summary:
    "Three days of clinical workshops, practice sessions and the annual general meeting for dental hygienists, therapists, assistants and dentists across Saskatchewan. Every session in the main theatre is streamed live, so members in Meadow Lake or Estevan earn the same credits as the people in the room.",
  venue: {
    name: "TCU Place",
    address: "35 22nd St E",
    city: "Saskatoon",
    province: "SK",
    postal: "S7K 0C8",
  },
  timezone: "America/Regina",
  days: [
    { id: "thu", date: "2027-04-22", label: "Thursday 22 April", short: "Thu 22" },
    { id: "fri", date: "2027-04-23", label: "Friday 23 April", short: "Fri 23" },
    { id: "sat", date: "2027-04-24", label: "Saturday 24 April", short: "Sat 24" },
  ],
  registrationCloses: "2027-04-09T23:59:00-06:00",
  earlyRateEnds: "2027-01-31T23:59:00-06:00",
  streamProvider: "5by5 Live",
  creditBody: "SAOHP continuing-competency program",
  creditCap: 18,
};

/** Sample tax rates for Saskatchewan. Shown on every summary as sample rates. */
export const TAX = {
  gstRate: 0.05,
  pstRate: 0.06,
  gstLabel: "GST (sample rate 5%)",
  pstLabel: "SK PST (sample rate 6%)",
} as const;

/** Group rate: applies automatically, never stacks with a promo code. */
export const GROUP_RULE = {
  minAttendees: 5,
  percent: 10,
  label: "Group rate, 5 or more attendees",
} as const;

/** The "today" the demo runs at, so capacity and promo expiry are stable. */
export const DEMO_NOW = "2026-11-25T10:00:00-06:00";
