"use client";

import { useEffect, useRef, useState } from "react";
import { Lock, Mail, Music, Ticket, Image as ImageIcon, type LucideIcon } from "lucide-react";
import type { GiftType } from "@/lib/gifts";

/** `pending` = date not known yet (server render / hydration, TEST_MODE off). */
export type DoorStatus = "pending" | "locked" | "unlocked" | "opened";

const SWING_MS = 700; // matches .door-panel transition in globals.css

const TYPE_ICONS: Record<GiftType, LucideIcon> = {
  letter: Mail,
  photo: ImageIcon,
  music: Music,
  coupon: Ticket,
};

type Props = {
  day: number;
  giftType: GiftType;
  status: DoorStatus;
  isToday: boolean;
  onOpen: (day: number, trigger: HTMLButtonElement) => void;
  onLocked: (day: number) => void;
};

export default function DoorCard({ day, giftType, status, isToday, onOpen, onLocked }: Props) {
  const [swinging, setSwinging] = useState(false);
  const [shaking, setShaking] = useState(false);
  const swingTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(swingTimer.current), []);

  const locked = status === "locked";
  const opened = status === "opened";
  const doorOpen = opened || swinging;
  const TypeIcon = TYPE_ICONS[giftType];

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    if (status === "pending" || swinging) return;
    if (locked) {
      setShaking(true);
      onLocked(day);
      return;
    }
    if (opened) {
      onOpen(day, button);
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSwinging(true);
    swingTimer.current = window.setTimeout(
      () => {
        setSwinging(false);
        onOpen(day, button);
      },
      reduceMotion ? 0 : SWING_MS,
    );
  };

  const stateLabel = locked ? "잠김" : opened ? "열림, 이미 열어 본 선물" : "열림";

  const glass = locked
    ? "border-white/10 bg-[linear-gradient(135deg,rgb(255_255_255/0.07),rgb(0_0_0/0.12)_50%,rgb(255_255_255/0.03))] text-cream/35 before:opacity-10"
    : isToday
      ? "border-apricot-light/80 bg-[linear-gradient(135deg,rgb(252_212_186/0.85),rgb(246_179_142/0.6)_50%,rgb(250_198_166/0.75))] text-ink"
      : "border-white/25 bg-[linear-gradient(135deg,rgb(255_255_255/0.24),rgb(255_255_255/0.07)_50%,rgb(255_255_255/0.14))] text-cream group-hover:bg-white/20";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`12월 ${day}일 선물${isToday ? ", 오늘" : ""}, ${stateLabel}`}
      aria-disabled={locked || status === "pending" || undefined}
      className={`group door-frame relative block aspect-[4/5] min-h-11 w-full rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-pine ${
        locked ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span
        onAnimationEnd={() => setShaking(false)}
        className={`relative block size-full rounded-xl ${
          isToday ? "shadow-[0_0_26px_4px_rgb(246_179_142/0.45)]" : ""
        } ${
          shaking
            ? "motion-safe:animate-shake"
            : !locked && !swinging
              ? "motion-safe:group-hover:animate-wiggle"
              : ""
        }`}
      >
        {/* Inside of the door, revealed when it swings open */}
        <span
          className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 ${
            doorOpen ? "" : "invisible"
          } ${
            opened
              ? `${isToday ? "border-apricot" : "border-gold"} bg-[radial-gradient(circle_at_center,#3a3216_0%,#1b2a1c_70%)] motion-safe:animate-glow`
              : "border-pine-light bg-pine-deep"
          }`}
        >
          <TypeIcon aria-hidden className="size-6 text-gold sm:size-7" strokeWidth={1.6} />
          <span className="font-display text-lg font-bold text-gold-light sm:text-xl">{day}</span>
        </span>

        {/* The frosted-glass door, hinged on its left edge */}
        <span
          data-open={doorOpen}
          className={`door-panel frost absolute inset-0 overflow-hidden rounded-xl border backdrop-blur-md shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_22px_rgb(0_0_0/0.35)] transition-colors ${glass}`}
        >
          {/* Window mullions etched into the glass */}
          <span aria-hidden className="absolute inset-2.5 rounded-lg border border-current opacity-20" />

          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            {isToday && !locked && (
              <span className="rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold tracking-widest text-apricot-light sm:text-xs">
                오늘
              </span>
            )}
            <span className="font-display text-3xl font-bold leading-none drop-shadow-sm sm:text-4xl">{day}</span>
          </span>

          {/* Door knob */}
          <span
            aria-hidden
            className={`absolute right-2.5 top-1/2 size-2 -translate-y-1/2 rounded-full shadow-inner sm:size-2.5 ${
              locked ? "bg-gold/40" : "bg-gold"
            }`}
          />

          {locked && (
            <span className="absolute right-1.5 top-1.5 rounded-full bg-ink/70 p-1.5 text-cream/90">
              <Lock aria-hidden className="size-3.5 sm:size-4" />
            </span>
          )}
        </span>

        {/* Brass hinges stay on the frame while the door swings */}
        <span aria-hidden className="absolute -left-0.5 top-[18%] h-4 w-1.5 rounded-sm bg-gold/85 shadow sm:h-5" />
        <span aria-hidden className="absolute -left-0.5 bottom-[18%] h-4 w-1.5 rounded-sm bg-gold/85 shadow sm:h-5" />
      </span>
    </button>
  );
}
