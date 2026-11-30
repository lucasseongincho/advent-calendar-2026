import { useCallback, useMemo, useSyncExternalStore } from "react";

// A tiny localStorage-backed store.
// - SSR safe: the server snapshot is always `null`, so the first client render
//   matches the server HTML and the stored value is applied right after hydration.
// - Failure safe: every storage access is wrapped in try/catch. If localStorage is
//   unavailable (private mode, blocked cookies, quota), values live in memory only.

const memory = new Map<string, string | null>();
const listeners = new Map<string, Set<() => void>>();

function readRaw(key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }
  memory.set(key, raw);
  return raw;
}

function writeRaw(key: string, raw: string): void {
  memory.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    // Keep the in-memory value; persistence just isn't available.
  }
  listeners.get(key)?.forEach((notify) => notify());
}

function subscribe(key: string, notify: () => void): () => void {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(notify);

  // Keep multiple tabs in sync.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    memory.set(key, event.newValue);
    notify();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    set.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

function parse<T>(raw: string | null, fallback: T, validate: (value: unknown) => value is T): T {
  if (raw === null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Returns `[value, setValue, hydrated]`. `hydrated` is false during SSR and the
 * hydration render, then true once the stored value has been read.
 * Pass a module-level `fallback` and `validate` so their identity is stable.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T,
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const raw = useSyncExternalStore(
    useCallback((notify: () => void) => subscribe(key, notify), [key]),
    () => readRaw(key),
    () => null,
  );
  const hydrated = useHydrated();

  const value = useMemo(() => parse(raw, fallback, validate), [raw, fallback, validate]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = parse(readRaw(key), fallback, validate);
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(prev) : next;
      writeRaw(key, JSON.stringify(resolved));
    },
    [key, fallback, validate],
  );

  return [value, setValue, hydrated];
}

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

// Validators shared by the calendar.

export function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((n) => Number.isInteger(n));
}
