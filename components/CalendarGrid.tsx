"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import DoorCard, { type DoorStatus } from "@/components/DoorCard";
import GiftModal from "@/components/GiftModal";
import Toast, { type ToastMessage } from "@/components/Toast";
import { STORAGE_KEYS, TEST_MODE, TOTAL_DAYS } from "@/lib/config";
import { daysUntil, isDayUnlocked, localDayKey, parseLocalDayKey } from "@/lib/date";
import { getGift } from "@/lib/gifts";
import { isNumberArray, useLocalStorage } from "@/lib/storage";

const SORTED_DAYS = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);
const NO_DAYS: number[] = [];

function isOrder(value: unknown): value is number[] | null {
  if (value === null) return true;
  if (!isNumberArray(value) || value.length !== TOTAL_DAYS) return false;
  const seen = new Set(value);
  return seen.size === TOTAL_DAYS && SORTED_DAYS.every((day) => seen.has(day));
}

function shuffled(days: number[]): number[] {
  const result = [...days];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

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
  const [order, setOrder, hydrated] = useLocalStorage<number[] | null>(STORAGE_KEYS.order, null, isOrder);
  const [opened, setOpened] = useLocalStorage(STORAGE_KEYS.opened, NO_DAYS, isNumberArray);
  const [couponsUsed, setCouponsUsed] = useLocalStorage(STORAGE_KEYS.couponsUsed, NO_DAYS, isNumberArray);
  const todayKey = useTodayKey();

  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const toastSeq = useRef(0);

  // Shuffle once on first visit; afterwards the saved order is reused.
  useEffect(() => {
    if (hydrated && order === null) setOrder(shuffled(SORTED_DAYS));
  }, [hydrated, order, setOrder]);

  const days = order ?? SORTED_DAYS;
  const today = todayKey ? parseLocalDayKey(todayKey) : null;

  const statusFor = (day: number): DoorStatus => {
    if (!TEST_MODE && !today) return "pending";
    if (today && !isDayUnlocked(day, today, TEST_MODE)) return "locked";
    return opened.includes(day) ? "opened" : "unlocked";
  };

  const handleOpen = useCallback(
    (day: number, trigger: HTMLButtonElement) => {
      triggerRef.current = trigger;
      setOpened((prev) => (prev.includes(day) ? prev : [...prev, day]));
      setToast(null);
      setActiveDay(day);
    },
    [setOpened],
  );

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
      <ol className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
        {days.map((day) => {
          const gift = getGift(day);
          if (!gift) return null;
          return (
            <li key={day}>
              <DoorCard
                day={day}
                giftType={gift.type}
                status={statusFor(day)}
                isToday={today !== null && today.month === 11 && today.date === day}
                onOpen={handleOpen}
                onLocked={handleLocked}
              />
            </li>
          );
        })}
      </ol>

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
    </>
  );
}
