"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import DatePreview from "@/components/DatePreview";
import DoorCard, { type DoorSize, type DoorStatus } from "@/components/DoorCard";
import GiftModal from "@/components/GiftModal";
import Toast, { type ToastMessage } from "@/components/Toast";
import { STORAGE_KEYS, TEST_MODE, TOTAL_DAYS } from "@/lib/config";
import { daysUntil, isDayUnlocked, localDayKey, parseLocalDayKey } from "@/lib/date";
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

  const today = todayKey ? parseLocalDayKey(todayKey) : null;

  const statusFor = (day: number): DoorStatus => {
    if (!TEST_MODE && !today) return "pending";
    if (today && !isDayUnlocked(day, today, TEST_MODE)) return "locked";
    return opened.includes(day) ? "opened" : "unlocked";
  };

  // First open: the door swings away and the tile itself becomes the gift.
  const handleReveal = useCallback(
    (day: number) => {
      setToast(null);
      setOpened((prev) => (prev.includes(day) ? prev : [...prev, day]));
    },
    [setOpened],
  );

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
  }, []);

  const activeGift = activeDay !== null ? getGift(activeDay) : undefined;

  return (
    <>
      <div className="bento-wrap mx-auto w-full max-w-2xl">
        <ol className="bento">
          {DAYS.map((day) => {
            const gift = getGift(day);
            if (!gift) return null;
            const layout = LAYOUT[day];
            return (
              <li key={day} className={layout?.cell}>
                <DoorCard
                  day={day}
                  size={layout?.size ?? "single"}
                  gift={gift}
                  status={statusFor(day)}
                  isToday={today !== null && today.month === 11 && today.date === day}
                  couponUsed={couponsUsed.includes(day)}
                  onReveal={handleReveal}
                  onOpen={handleOpen}
                  onLocked={handleLocked}
                />
              </li>
            );
          })}
        </ol>
      </div>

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
