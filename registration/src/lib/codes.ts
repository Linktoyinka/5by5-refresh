/**
 * Ticket codes: "SAO-" + 7 Crockford base32 characters + 1 check character,
 * shown as SAO-4KQ7-M2X9. The check character catches most typos at the desk.
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const CODE_PREFIX = "SAO";

function checkChar(body: string): string {
  let sum = 0;
  for (let i = 0; i < body.length; i++) sum += (i + 1) * ALPHABET.indexOf(body[i]);
  return ALPHABET[sum % 32];
}

/** Builds a code from a 35-bit number (deterministic for seed data). */
export function ticketCodeFromNumber(n: number): string {
  let x = Math.floor(Math.abs(n)) % 32 ** 7;
  let body = "";
  for (let i = 0; i < 7; i++) {
    body = ALPHABET[x % 32] + body;
    x = Math.floor(x / 32);
  }
  const full = body + checkChar(body);
  return `${CODE_PREFIX}-${full.slice(0, 4)}-${full.slice(4)}`;
}

export function randomTicketCode(random: () => number = Math.random): string {
  return ticketCodeFromNumber(Math.floor(random() * 32 ** 7));
}

/**
 * Normalises typed or scanned input: case, spaces, missing dashes, and the
 * look-alike letters Crockford base32 folds (O to 0, I and L to 1).
 * Returns null if the code cannot be a valid ticket.
 */
export function normaliseTicketCode(input: string): string | null {
  let raw = input.toUpperCase().replace(/[\s-]/g, "");
  if (raw.startsWith(CODE_PREFIX)) raw = raw.slice(CODE_PREFIX.length);
  raw = raw.replace(/O/g, "0").replace(/[IL]/g, "1");
  if (raw.length !== 8 || [...raw].some((c) => !ALPHABET.includes(c))) return null;
  const body = raw.slice(0, 7);
  if (checkChar(body) !== raw[7]) return null;
  return `${CODE_PREFIX}-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** Small seeded PRNG (mulberry32) so seed data is identical on every load. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
