"use client";

/**
 * The person's answers, their swaps and where they were, kept in this browser only. There is
 * no account, nothing is sent, and no sets or weights are recorded.
 */
import { useSyncExternalStore } from "react";
import type { Profile, Swaps } from "./trainer";

type Saved = { profile?: Profile; swaps: Record<string, Swaps>; last?: { plan: string; day: string } };

const KEY = "fitsplit-trainer-v1";
const EMPTY: Saved = { swaps: {} };

let cache: Saved | null = null;
const listeners = new Set<() => void>();

function load(): Saved {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Saved | null;
    return raw && typeof raw.swaps === "object" && raw.swaps ? raw : EMPTY;
  } catch {
    return EMPTY;
  }
}

const read = () => (cache ??= load());

function write(next: Saved) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode or full storage: it lasts for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => {
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useSaved = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const dayKey = (plan: string, day: string) => `${plan}/${day}`;

/** New answers start every session from the trainer's suggestion again. */
export function saveProfile(profile: Profile) {
  write({ ...read(), profile, swaps: {} });
}

export function swapSlot(key: string, slot: number, id: string) {
  const saved = read();
  write({ ...saved, swaps: { ...saved.swaps, [key]: { ...saved.swaps[key], [slot]: id } } });
}

export function resetSwaps(key: string) {
  const saved = read();
  const swaps = { ...saved.swaps };
  delete swaps[key];
  write({ ...saved, swaps });
}

/** Remembers the day opened; opening another plan's day makes that plan theirs. */
export function rememberPlace(plan: string, day: string) {
  const saved = read();
  if (saved.last?.plan === plan && saved.last.day === day && (!saved.profile || saved.profile.plan === plan)) return;
  write({ ...saved, last: { plan, day }, ...(saved.profile ? { profile: { ...saved.profile, plan } } : {}) });
}
