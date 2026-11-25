"use client";

import { seatCount, ticketsSold } from "@/lib/capacity";
import { useLocalOrders } from "@/lib/store";
import type { TicketTypeId } from "@/lib/types";

/** Places left for a pass: the seed count from the server plus orders made on this device. */
export function TicketSeats({ ticketId, capacity, seedTaken, unit }: { ticketId: TicketTypeId; capacity: number; seedTaken: number; unit: string }) {
  const local = useLocalOrders();
  const s = seatCount(capacity, seedTaken + ticketsSold(local, ticketId));
  return (
    <div>
      <div className="meter" data-status={s.status} aria-hidden="true">
        <span style={{ width: `${(s.taken / s.capacity) * 100}%` }} />
      </div>
      <p className={`tabular mt-1.5 text-sm ${s.status === "low" ? "font-medium text-amber" : s.status === "full" ? "font-medium text-red" : "text-muted"}`}>
        {s.status === "full" ? "Sold out" : `${s.remaining} of ${s.capacity} ${unit} left`}
      </p>
    </div>
  );
}
