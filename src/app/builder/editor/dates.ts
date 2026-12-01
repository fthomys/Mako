"use client";

import { useSyncExternalStore } from "react";
import { parseTime } from "@/lib/blocks";

const pad = (n: number) => String(n).padStart(2, "0");

/** ISO time to the value a datetime-local input expects, in the browser's time zone. */
export function toLocalInput(iso: string | undefined): string {
  const t = parseTime(iso);
  if (t === null) return "";
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

const when = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function formatWhen(iso: string | undefined): string {
  const t = parseTime(iso);
  return t === null ? "" : when.format(t);
}

const noop = () => () => {};

/**
 * False during server rendering and hydration, true afterwards. Anything that
 * depends on the visitor's clock or time zone waits for it, so the server's
 * time zone never leaks into the markup.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
