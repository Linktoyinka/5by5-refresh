const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const cadWhole = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });

/** $1,450.00 */
export const money = (cents: number) => cad.format(cents / 100);
/** $1,450 when there are no cents, otherwise $1,450.50 */
export const price = (cents: number) => (cents % 100 === 0 ? cadWhole.format(cents / 100) : cad.format(cents / 100));

/** "08:30" to "8:30 am" */
export function clock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const credits = (n: number) => `${n % 1 === 0 ? n.toFixed(0) : n.toFixed(1)} ${n === 1 ? "credit" : "credits"}`;

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-CA")} ${n === 1 ? one : many}`;
}
