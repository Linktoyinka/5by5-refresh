"use client";

import { useMemo } from "react";
import { SEED_ORDERS } from "@/data/seed-orders";
import { buildState, seedCheckIns } from "@/lib/checkin";
import { useCheckIns } from "@/lib/store";
import { useAllOrders } from "@/lib/use-all-orders";

const SEED_EVENTS = seedCheckIns(SEED_ORDERS);

/** Orders, attendees and check-in state shared by the desk and the dashboard. */
export function useDeskData() {
  const orders = useAllOrders();
  const localEvents = useCheckIns();
  const attendees = useMemo(() => orders.flatMap((o) => o.attendees), [orders]);
  const events = useMemo(() => [...SEED_EVENTS, ...localEvents], [localEvents]);
  const state = useMemo(() => buildState(events), [events]);
  return { orders, attendees, events, state };
}
