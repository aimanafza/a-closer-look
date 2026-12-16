"use client";

import { useSyncExternalStore } from "react";

const KEY = "acl:streak";

export type StreakState = { count: number; lastDay: string | null };

function read(): StreakState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as StreakState;
  } catch {}
  return { count: 0, lastDay: null };
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("acl:streak", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("acl:streak", cb);
  };
}

/** Current streak, counting a streak as lost only when a full day is missed. */
export function useStreak(): number {
  return useSyncExternalStore(
    subscribe,
    () => {
      const s = read();
      if (!s.lastDay) return 0;
      const diff = daysBetween(s.lastDay, today());
      return diff <= 1 ? s.count : 0;
    },
    () => 0,
  );
}

export function recordLessonComplete() {
  const s = read();
  const t = today();
  if (s.lastDay === t) return;
  const next = s.lastDay && daysBetween(s.lastDay, t) === 1 ? s.count + 1 : 1;
  localStorage.setItem(KEY, JSON.stringify({ count: next, lastDay: t }));
  window.dispatchEvent(new Event("acl:streak"));
}

function today() {
  return new Date().toLocaleDateString("en-CA");
}

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}
