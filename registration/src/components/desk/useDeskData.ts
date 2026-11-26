"use client";

import { useMemo } from "react";
import { getSeedOrders } from "@/data/seed-orders";
import { buildState, seedCheckIns } from "@/lib/checkin";
import { useCheckIns } from "@/lib/store";
import { useAllOrders } from "@/lib/use-all-orders";

let seedEvents: ReturnType<typeof seedCheckIns> | null = null;
const getSeedEvents = () => (seedEvents ??= seedCheckIns(getSeedOrders()));

/** Orders, attendees and check-in state shared by the desk and the dashboard. */
export function useDeskData() {
  const orders = useAllOrders();
  const localEvents = useCheckIns();
  const attendees = useMemo(() => orders.flatMap((o) => o.attendees), [orders]);
  const events = useMemo(() => [...getSeedEvents(), ...localEvents], [localEvents]);
  const state = useMemo(() => buildState(events), [events]);
  return { orders, attendees, events, state };
}
