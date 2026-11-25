import type { Session } from "@/lib/types";

const THEATRE = "Sid Buckwold Theatre";
const LAB = "Clinic Lab, Hall D";

/**
 * Programme for the sample conference. Plenaries and the AGM are included with
 * every pass; sessions and workshops are booked and count against seats.
 * Seats only count in-person bookings: streamed sessions have no virtual limit.
 */
export const SESSIONS: Session[] = [
  // Thursday
  {
    id: "p1", code: "P1", title: "Oral health and diabetes care in rural Saskatchewan",
    speaker: "Dr. Maren Lindqvist", speakerRole: "Associate professor, community health",
    day: "thu", start: "08:30", end: "10:00", room: THEATRE, kind: "plenary", track: "Public health",
    credits: 1.5, capacity: null, streamed: true, feeCents: 0,
  },
  {
    id: "w101", code: "W101", title: "Implant maintenance with ultrasonic and air-polishing instruments",
    speaker: "Kelsey Tootoosis, RDH", speakerRole: "Periodontal practice, Prince Albert",
    day: "thu", start: "10:30", end: "13:00", room: LAB, kind: "workshop", track: "Clinical",
    credits: 2.5, capacity: 28, streamed: false, feeCents: 4500,
  },
  {
    id: "s102", code: "S102", title: "Reading the 2026 radiation safety update, line by line",
    speaker: "Arjun Mehta", speakerRole: "Radiation safety officer",
    day: "thu", start: "10:30", end: "12:00", room: "Salon A", kind: "session", track: "Practice",
    credits: 1.5, capacity: 140, streamed: false, feeCents: 0,
  },
  {
    id: "s103", code: "S103", title: "Silver diamine fluoride: five years of community data",
    speaker: "Dr. Hélène Gagnon", speakerRole: "Dental public health specialist",
    day: "thu", start: "10:30", end: "12:00", room: THEATRE, kind: "session", track: "Public health",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },
  {
    id: "s104", code: "S104", title: "Medical emergencies in the operatory: a scenario run-through",
    speaker: "Dr. Owen Kayseas", speakerRole: "Emergency physician, Regina",
    day: "thu", start: "13:30", end: "15:00", room: "Salon B", kind: "session", track: "Clinical",
    credits: 1.5, capacity: 110, streamed: false, feeCents: 0,
  },
  {
    id: "s105", code: "S105", title: "Ethics and the practice standard: six case reviews",
    speaker: "Lorraine Petrowski", speakerRole: "Practice advisor",
    day: "thu", start: "13:30", end: "15:00", room: THEATRE, kind: "session", track: "Practice",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },
  {
    id: "w106", code: "W106", title: "Local anaesthesia refresher: buccal and palatal techniques",
    speaker: "Dr. Samuel Achterberg", speakerRole: "Oral surgeon, Saskatoon",
    day: "thu", start: "15:30", end: "17:30", room: LAB, kind: "workshop", track: "Clinical",
    credits: 2, capacity: 24, streamed: false, feeCents: 6000,
  },
  {
    id: "s107", code: "S107", title: "Patients living with dementia: chairside approaches that work",
    speaker: "Teresa Delorme, RDT", speakerRole: "Long-term care outreach",
    day: "thu", start: "15:30", end: "17:00", room: THEATRE, kind: "session", track: "Clinical",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },

  // Friday
  {
    id: "p2", code: "P2", title: "AI in radiograph reading: what it gets wrong, and why",
    speaker: "Dr. Kwame Asante", speakerRole: "Oral and maxillofacial radiologist",
    day: "fri", start: "08:30", end: "10:00", room: THEATRE, kind: "plenary", track: "Clinical",
    credits: 1.5, capacity: null, streamed: true, feeCents: 0,
  },
  {
    id: "w201", code: "W201", title: "Periodontal charting and risk assessment with the staging and grading system",
    speaker: "Jordana Wiebe, RDH", speakerRole: "Clinical instructor",
    day: "fri", start: "10:30", end: "13:00", room: LAB, kind: "workshop", track: "Clinical",
    credits: 2.5, capacity: 32, streamed: false, feeCents: 3500,
  },
  {
    id: "s202", code: "S202", title: "Running a mobile hygiene practice in long-term care",
    speaker: "Melanie Kowalchuk, RDH", speakerRole: "Mobile practice owner, Yorkton",
    day: "fri", start: "10:30", end: "12:00", room: "Salon A", kind: "session", track: "Practice",
    credits: 1.5, capacity: 140, streamed: false, feeCents: 0,
  },
  {
    id: "s203", code: "S203", title: "Instrument reprocessing: what audits of 40 clinics found",
    speaker: "Rhonda Sawatzky", speakerRole: "Infection prevention consultant",
    day: "fri", start: "10:30", end: "12:00", room: THEATRE, kind: "session", track: "Practice",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },
  {
    id: "s204", code: "S204", title: "Oral health partnerships with northern First Nations communities",
    speaker: "Dr. Clifford Ratt", speakerRole: "Community dentist, La Ronge",
    day: "fri", start: "13:30", end: "15:00", room: THEATRE, kind: "session", track: "Public health",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },
  {
    id: "s205", code: "S205", title: "Fee guides, billing and records that hold up in an audit",
    speaker: "Darcy Hryniuk", speakerRole: "Practice management consultant",
    day: "fri", start: "13:30", end: "15:00", room: "Salon A", kind: "session", track: "Practice",
    credits: 1.5, capacity: 140, streamed: false, feeCents: 0,
  },
  {
    id: "w206", code: "W206", title: "Isolation and rubber dam for paediatric patients",
    speaker: "Dr. Ana Lucía Ferreyra", speakerRole: "Paediatric dentist",
    day: "fri", start: "15:30", end: "17:30", room: LAB, kind: "workshop", track: "Clinical",
    credits: 2, capacity: 30, streamed: false, feeCents: 2500,
  },
  {
    id: "s207", code: "S207", title: "Vaping, cannabis and the adolescent mouth",
    speaker: "Dr. Neha Bains", speakerRole: "Oral medicine, Saskatoon",
    day: "fri", start: "15:30", end: "17:00", room: THEATRE, kind: "session", track: "Clinical",
    credits: 1.5, capacity: 380, streamed: true, feeCents: 0,
  },

  // Saturday
  {
    id: "agm", code: "AGM", title: "Annual general meeting and board elections",
    speaker: "SAOHP Board of Directors", speakerRole: "Members vote in the room or online",
    day: "sat", start: "08:30", end: "10:00", room: THEATRE, kind: "agm", track: "Association",
    credits: 0, capacity: null, streamed: true, feeCents: 0,
  },
  {
    id: "p3", code: "P3", title: "Closing plenary: the oral health workforce from 2027 to 2032",
    speaker: "Dr. Jennifer Okafor", speakerRole: "Health workforce researcher",
    day: "sat", start: "10:15", end: "11:45", room: THEATRE, kind: "plenary", track: "Public health",
    credits: 1.5, capacity: null, streamed: true, feeCents: 0,
  },
  {
    id: "w302", code: "W302", title: "Intraoral scanning for hygienists and therapists",
    speaker: "Marc-André Bouchard", speakerRole: "Digital dentistry trainer",
    day: "sat", start: "12:30", end: "14:30", room: LAB, kind: "workshop", track: "Clinical",
    credits: 2, capacity: 24, streamed: false, feeCents: 0,
  },
];

export const SESSION_BY_ID: Record<string, Session> = Object.fromEntries(SESSIONS.map((s) => [s.id, s]));

/** Sessions that need booking (everything except plenaries and the AGM). */
export const BOOKABLE = SESSIONS.filter((s) => s.kind === "session" || s.kind === "workshop");
