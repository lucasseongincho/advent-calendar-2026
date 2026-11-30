"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Celebration from "@/components/Celebration";
import DatePreview from "@/components/DatePreview";
import DoorCard, { type DoorSize, type DoorStatus } from "@/components/DoorCard";
import { HEAVY_SNOW_EVENT } from "@/components/Snowfall";
import GiftModal from "@/components/GiftModal";
import Toast, { type ToastMessage } from "@/components/Toast";
import { STORAGE_KEYS, TEST_MODE, TOTAL_DAYS } from "@/lib/config";
import { daysUntil, isDayUnlocked, localDayKey, parseLocalDayKey } from "@/lib/date";
import { FINALE } from "@/lib/finale";
import { getGift } from "@/lib/gifts";
import { DATE_PREVIEW_ENABLED, usePreviewDateKey } from "@/lib/preview";
import { isNumberArray, useLocalStorage } from "@/lib/storage";

const DAYS = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);
const NO_DAYS: number[] = [];

// Bento layout on a 4-column grid: day 1 and day 25 are large 2x2 tiles,
// day 24 is a wide 2x1 tile under 22-23. Every other day is a single tile.
const LAYOUT: Record<number, { cell: string; size: DoorSize }> = {
  1: { cell: "col-span-2 row-span-2", size: "large" },
  24: { cell: "col-span-2 col-start-1 row-start-8", size: "wide" },
  25: { cell: "col-span-2 row-span-2 col-start-3 row-start-7", size: "large" },
};

// Grid measurements shared by the rows (globals.css .bento) and the finale photo
// slices (DoorCard). Row height follows column width, so tiles keep their shape.
const BENTO_VARS = {
  "--cell-w": "calc((100cqw - 3 * var(--gap)) / 4)",
  "--cell-h": "calc(var(--cell-w) / 1.55)",
  "--grid-h": "calc(8 * var(--cell-h) + 7 * var(--gap))",
} as React.CSSProperties;

/** Top-left grid cell (0-based column, row) of each day in the layout above. */
function gridPosition(day: number): { col: number; row: number } {
  if (day === 1) return { col: 0, row: 0 };
  if (day <= 5) return { col: 2 + ((day - 2) % 2), row: Math.floor((day - 2) / 2) };
  if (day <= 21) return { col: (day - 6) % 4, row: 2 + Math.floor((day - 6) / 4) };
  if (day === 22 || day === 23) return { col: day - 22, row: 6 };
  if (day === 24) return { col: 0, row: 7 };
  return { col: 2, row: 6 };
}

// Finale timing: tiles flip in a diagonal wave from the top-left, then the
// message rises over the finished photo. The sparkles and heavy snow run alongside.
const FLIP_STAGGER_MS = 90;
const MESSAGE_DELAY_MS = 1700;
const FINALE_MS = 6500;

/** idle: nothing playing · pending: last door opened, waiting for its popup to close · playing: finale running */
type FinalePhase = "idle" | "pending" | "playing";

// "Today" as a local-date string. `null` on the server, so nothing date-dependent
// is baked into the HTML; re-checked every 30s and on tab focus to catch midnight.
function subscribeToToday(notify: () => void) {
  const timer = window.setInterval(notify, 30_000);
  document.addEventListener("visibilitychange", notify);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", notify);
  };
}

function useTodayKey(): string | null {
  return useSyncExternalStore(
    subscribeToToday,
    () => localDayKey(new Date()),
    () => null,
  );
}

export default function CalendarGrid() {
  const [opened, setOpened] = useLocalStorage(STORAGE_KEYS.opened, NO_DAYS, isNumberArray);
  const [couponsUsed, setCouponsUsed] = useLocalStorage(STORAGE_KEYS.couponsUsed, NO_DAYS, isNumberArray);
  const realTodayKey = useTodayKey();
  const previewKey = usePreviewDateKey();
  const todayKey = previewKey ?? realTodayKey;

  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const toastSeq = useRef(0);

  const [finale, setFinale] = useState<FinalePhase>("idle");
  const [showGifts, setShowGifts] = useState(false);
  const finaleTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(finaleTimer.current), []);

  const complete = DAYS.every((day) => opened.includes(day));
  // Once every door is open, the grid shows the photo (unless she switches back
  // to the gifts). While the last gift's popup is still open, keep the gifts.
  const showPuzzle = complete && finale !== "pending" && !showGifts;

  const today = todayKey ? parseLocalDayKey(todayKey) : null;

  const statusFor = (day: number): DoorStatus => {
    if (!TEST_MODE && !today) return "pending";
    if (today && !isDayUnlocked(day, today, TEST_MODE)) return "locked";
    return opened.includes(day) ? "opened" : "unlocked";
  };

  // First open: the door swings away and the tile itself becomes the gift.
  // If that was the last closed door, the finale plays once its popup closes.
  const handleReveal = useCallback(
    (day: number) => {
      setToast(null);
      const isLastDoor = !opened.includes(day) && DAYS.every((d) => d === day || opened.includes(d));
      if (isLastDoor) setFinale("pending");
      setOpened((prev) => (prev.includes(day) ? prev : [...prev, day]));
    },
    [opened, setOpened],
  );

  const startFinale = useCallback(() => {
    setShowGifts(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFinale("idle"); // just show the finished photo
      return;
    }
    setFinale("playing");
    window.dispatchEvent(new Event(HEAVY_SNOW_EVENT));
    window.clearTimeout(finaleTimer.current);
    finaleTimer.current = window.setTimeout(() => setFinale("idle"), FINALE_MS);
  }, []);

  // Shows the full gift (letter, coupon button, ...): right after the first
  // reveal, and whenever an opened tile is tapped.
  const handleOpen = useCallback((day: number, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setToast(null);
    setActiveDay(day);
  }, []);

  const handleLocked = (day: number) => {
    if (!today) return;
    const n = daysUntil(day, today);
    setToast({
      id: ++toastSeq.current,
      lines: ["아직 열 수 없어요! 조금만 더 기다려 주세요.", `D-${n} · ${n}일 뒤에 열 수 있어요.`],
    });
  };

  const dismissToast = useCallback(() => setToast(null), []);

  const closeModal = useCallback(() => {
    setActiveDay(null);
    triggerRef.current?.focus();
    if (finale === "pending") startFinale();
  }, [finale, startFinale]);

  const activeGift = activeDay !== null ? getGift(activeDay) : undefined;

  return (
    <>
      <div className="bento-wrap relative mx-auto w-full max-w-2xl">
        <ol className="bento" style={BENTO_VARS}>
          {DAYS.map((day) => {
            const gift = getGift(day);
            if (!gift) return null;
            const layout = LAYOUT[day];
            const { col, row } = gridPosition(day);
            return (
              <li key={day} className={layout?.cell}>
                <DoorCard
                  day={day}
                  size={layout?.size ?? "single"}
                  gift={gift}
                  status={statusFor(day)}
                  isToday={today !== null && today.month === 11 && today.date === day}
                  couponUsed={couponsUsed.includes(day)}
                  puzzle={
                    showPuzzle ? { col, row, animate: finale === "playing", delayMs: (col + row) * FLIP_STAGGER_MS } : undefined
                  }
                  onReveal={handleReveal}
                  onOpen={handleOpen}
                  onLocked={handleLocked}
                />
              </li>
            );
          })}
        </ol>

        {/* The message rising over the photo as the finale finishes */}
        {finale === "playing" && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
            <p
              style={{ "--message-delay": `${MESSAGE_DELAY_MS}ms` } as React.CSSProperties}
              className="finale-message rounded-full bg-ink/55 px-6 py-3 font-serif text-2xl font-bold text-cream shadow-2xl shadow-black/50 backdrop-blur-md sm:px-10 sm:py-5 sm:text-4xl"
            >
              {FINALE.message}
            </p>
          </div>
        )}
      </div>

      {complete && finale !== "pending" && (
        <div className="mt-8 flex flex-col items-center gap-4 text-center">
          {showPuzzle && (
            <p role="status" className="font-serif text-2xl font-bold text-cream sm:text-3xl">
              {FINALE.message}
            </p>
          )}
          <button
            type="button"
            onClick={() => setShowGifts((v) => !v)}
            className="inline-flex min-h-11 items-center rounded-full border border-cream/25 px-5 text-sm text-cream/80 transition-colors hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {showGifts ? "사진 다시 보기" : "선물 다시 보기"}
          </button>
        </div>
      )}

      {finale === "playing" && <Celebration />}

      {activeDay !== null && activeGift && (
        <GiftModal
          key={activeDay}
          day={activeDay}
          gift={activeGift}
          couponUsed={couponsUsed.includes(activeDay)}
          onUseCoupon={() => setCouponsUsed((prev) => (prev.includes(activeDay) ? prev : [...prev, activeDay]))}
          onClose={closeModal}
        />
      )}

      <Toast message={toast} onDismiss={dismissToast} />

      {DATE_PREVIEW_ENABLED && realTodayKey && <DatePreview realTodayKey={realTodayKey} previewKey={previewKey} />}
    </>
  );
}
