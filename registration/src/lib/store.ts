"use client";

import { useMemo, useSyncExternalStore } from "react";
import { SEED_ORDERS } from "@/data/seed-orders";
import type { Draft } from "@/lib/registration";
import type { CheckInEvent, Order } from "@/lib/types";

/**
 * Everything this demo saves lives in localStorage on the visitor's device.
 * Seed orders are never stored, so "Reset demo data" just clears these keys.
 */
export const KEYS = {
  orders: "5by5-register:orders:v1",
  draft: "5by5-register:draft:v1",
  checkins: "5by5-register:checkins:v1",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
    emit(key);
    return true;
  } catch {
    return false;
  }
}

// ---------- tiny subscription layer (also follows other tabs) ----------
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
function emit(key: string) {
  cache.delete(key);
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key) cache.delete(e.key);
    else cache.clear();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
function snapshot<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    /* storage blocked */
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  const value = raw ? (JSON.parse(raw) as T) : fallback;
  cache.set(key, { raw, value });
  return value;
}

const NO_ORDERS: Order[] = [];
const NO_CHECKINS: CheckInEvent[] = [];

// ---------- orders ----------
export function useLocalOrders(): Order[] {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(KEYS.orders, NO_ORDERS),
    () => NO_ORDERS,
  );
}

/** Seed orders plus anything registered on this device. */
export function useAllOrders(): Order[] {
  const local = useLocalOrders();
  return useMemo(() => (local.length ? [...SEED_ORDERS, ...local] : SEED_ORDERS), [local]);
}

export function saveOrder(order: Order): boolean {
  return write(KEYS.orders, [...read<Order[]>(KEYS.orders, []), order]);
}

export function getLocalOrders(): Order[] {
  return read<Order[]>(KEYS.orders, []);
}

// ---------- draft ----------
export function loadDraft(): Draft | null {
  const d = read<Draft | null>(KEYS.draft, null);
  return d && d.version === 1 && Array.isArray(d.attendees) && d.attendees.length ? d : null;
}

export function saveDraft(draft: Draft): boolean {
  return write(KEYS.draft, draft);
}

export function clearDraft(): void {
  write(KEYS.draft, null);
}

// ---------- check-ins ----------
export function useCheckIns(): CheckInEvent[] {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(KEYS.checkins, NO_CHECKINS),
    () => NO_CHECKINS,
  );
}

export function appendCheckIn(event: CheckInEvent): boolean {
  return write(KEYS.checkins, [...read<CheckInEvent[]>(KEYS.checkins, []), event]);
}

// ---------- reset ----------
export function resetDemo(): void {
  Object.values(KEYS).forEach((k) => write(k, null));
}
