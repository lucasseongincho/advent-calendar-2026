import { useSyncExternalStore } from "react";
import { DATE_PREVIEW_IN_PRODUCTION } from "@/lib/config";
import { isLocalDayKey } from "@/lib/date";

// Date preview: `?date=YYYY-MM-DD` makes the calendar treat that date as today.
// Read from window.location (not useSearchParams) so the page stays fully static
// and nothing changes in the server-rendered HTML.

export const DATE_PREVIEW_ENABLED = process.env.NODE_ENV !== "production" || DATE_PREVIEW_IN_PRODUCTION;

const PARAM = "date";
const listeners = new Set<() => void>();

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("popstate", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("popstate", notify);
  };
}

function readPreviewKey(): string | null {
  if (!DATE_PREVIEW_ENABLED) return null;
  const value = new URLSearchParams(window.location.search).get(PARAM);
  return value && isLocalDayKey(value) ? value : null;
}

/** The previewed "today" as "YYYY-MM-DD", or null when not previewing. */
export function usePreviewDateKey(): string | null {
  return useSyncExternalStore(subscribe, readPreviewKey, () => null);
}

/** Sets or clears the preview date, keeping it in the URL so a refresh keeps it. */
export function setPreviewDateKey(key: string | null): void {
  const url = new URL(window.location.href);
  if (key) url.searchParams.set(PARAM, key);
  else url.searchParams.delete(PARAM);
  window.history.replaceState(window.history.state, "", url);
  listeners.forEach((notify) => notify());
}
