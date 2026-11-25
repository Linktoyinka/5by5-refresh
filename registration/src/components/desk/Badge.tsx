import { EVENT } from "@/data/event";
import { TICKET_BY_ID } from "@/data/tickets";
import type { Attendee, TicketTypeId } from "@/lib/types";
import { QrCode } from "../QrCode";

/** Badge band colours: brand navy and green, plus two darker tones for students and exhibitors. */
const BAND: Record<TicketTypeId, { bg: string; fg: string; label: string }> = {
  full: { bg: "#222a35", fg: "#ffffff", label: "Delegate" },
  day: { bg: "#a8cf45", fg: "#222a35", label: "Day delegate" },
  virtual: { bg: "#646b75", fg: "#ffffff", label: "Online" },
  student: { bg: "#4d6b10", fg: "#ffffff", label: "Student" },
  booth: { bg: "#8a5a00", fg: "#ffffff", label: "Exhibitor" },
};

/** A 4 x 3 inch name badge. Used for the on-screen preview and for printing. */
export function Badge({ attendee: a, name, compact = false }: { attendee: Attendee; name?: string; compact?: boolean }) {
  const band = BAND[a.ticketTypeId];
  const day = a.day ? EVENT.days.find((d) => d.id === a.day)?.label : null;
  const display = name ?? `${a.firstName} ${a.lastName}`;
  const [first, ...rest] = display.split(" ");
  return (
    <div
      className="badge flex flex-col overflow-hidden rounded-[6px] border border-line-strong bg-white text-ink"
      style={{ width: compact ? 288 : "4in", height: compact ? 216 : "3in" }}
    >
      <div className="flex items-center justify-between px-4 py-2" style={{ background: "#f5f6fa" }}>
        <span className="font-display text-[17px] font-semibold">{EVENT.shortName}</span>
        <span className="text-[11px] text-muted">Saskatoon, 22 to 24 April</span>
      </div>
      <div className="flex flex-1 items-center gap-3 px-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-[34px] font-semibold leading-none">{first}</p>
          <p className="mt-0.5 truncate font-display text-[20px] font-semibold leading-tight">{rest.join(" ")}</p>
          <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-text">
            {name ? `Booth staff, ${a.organization}` : a.organization}
          </p>
        </div>
        <QrCode value={a.ticketCode} label={`Badge QR for ${display}`} size={78} />
      </div>
      <div className="flex items-center justify-between px-4 py-1.5 text-[13px] font-medium" style={{ background: band.bg, color: band.fg }}>
        <span className="uppercase tracking-[0.12em]">{band.label}</span>
        <span>{day ?? TICKET_BY_ID[a.ticketTypeId].includes[0]}</span>
      </div>
    </div>
  );
}
