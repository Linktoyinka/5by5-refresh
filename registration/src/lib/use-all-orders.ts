"use client";

import { useMemo } from "react";
import { SEED_ORDERS } from "@/data/seed-orders";
import { useLocalOrders } from "@/lib/store";
import type { Order } from "@/lib/types";

/**
 * Seed orders plus anything registered on this device. Kept apart from the
 * store so pages that only need local orders don't ship the seed generator.
 */
export function useAllOrders(): Order[] {
  const local = useLocalOrders();
  return useMemo(() => (local.length ? [...SEED_ORDERS, ...local] : SEED_ORDERS), [local]);
}
