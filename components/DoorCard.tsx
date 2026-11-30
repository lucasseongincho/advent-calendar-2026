"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Lock, Mail, Music, Ticket, Image as ImageIcon, type LucideIcon } from "lucide-react";
import type { GiftType } from "@/lib/gifts";

/** `pending` = date not known yet (server render / hydration, TEST_MODE off). */
export type DoorStatus = "pending" | "locked" | "unlocked" | "opened";

const SWING_MS = 850; // matches .door-panel transition in globals.css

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
  /** Photo shown in the window once the door is open. */
  windowPhoto?: string;
  onOpen: (day: number, trigger: HTMLButtonElement) => void;
  onLocked: (day: number) => void;
};

export default function DoorCard({ day, giftType, status, isToday, windowPhoto, onOpen, onLocked }: Props) {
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

  // Frosted glass: lightly tinted and blurred so the window behind shows through softly.
  const glass = locked
    ? "border-white/10 bg-[linear-gradient(135deg,rgb(20_41_31/0.55),rgb(8_18_13/0.7))] text-cream/35 before:opacity-15"
    : isToday
      ? "border-apricot-light/80 bg-[linear-gradient(135deg,rgb(252_212_186/0.62),rgb(246_179_142/0.42)_55%,rgb(250_198_166/0.55))] text-ink"
      : "border-white/30 bg-[linear-gradient(135deg,rgb(255_255_255/0.2),rgb(255_255_255/0.06)_55%,rgb(255_255_255/0.12))] text-cream group-hover:bg-white/15";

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
        {/* The window behind the door: a photo, or a warm lit-window scene */}
        <span
          className={`absolute inset-0 overflow-hidden rounded-xl border-2 bg-pine-deep ${
            opened ? (isToday ? "border-apricot" : "border-gold/80") : "border-pine-light"
          }`}
        >
          {windowPhoto ? (
            <Image src={windowPhoto} alt="" fill sizes="(max-width: 768px) 33vw, 200px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgb(232_168_58/0.6),transparent_62%),radial-gradient(circle_at_75%_22%,rgb(243_233_210/0.35)_0,rgb(243_233_210/0.35)_6%,transparent_7%),linear-gradient(180deg,#0f2219,#1f3d2e)]" />
          )}

          {/* Recessed-window depth */}
          <span aria-hidden className="absolute inset-0 shadow-[inset_0_6px_16px_rgb(0_0_0/0.5)]" />

          {/* Shadow the open door casts across the window */}
          <span
            aria-hidden
            className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-black/50 to-transparent transition-opacity duration-700 ${
              doorOpen ? "opacity-100" : "opacity-0"
            }`}
          />

          {opened && (
            <>
              {!windowPhoto && (
                <TypeIcon
                  aria-hidden
                  className="absolute left-1/2 top-[42%] size-6 -translate-x-1/2 -translate-y-1/2 text-gold-light/90 sm:size-7"
                  strokeWidth={1.5}
                />
              )}
              <span className="absolute bottom-1.5 right-1.5 rounded-md bg-ink/70 px-1.5 font-numeral text-sm leading-6 text-cream sm:text-base">
                {day}
              </span>
            </>
          )}
        </span>

        {/* The frosted-glass door, hinged on its left edge */}
        <span
          data-open={doorOpen}
          className={`door-panel frost absolute inset-0 overflow-hidden rounded-xl border backdrop-blur-[5px] transition-colors ${glass}`}
        >
          {/* Etched inner pane line */}
          <span aria-hidden className="absolute inset-2.5 rounded-lg border border-current opacity-20" />

          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            {isToday && !locked && (
              <span className="rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold tracking-widest text-apricot-light sm:text-xs">
                오늘
              </span>
            )}
            <span className="font-numeral text-4xl font-medium leading-none [text-shadow:0_1px_6px_rgb(0_0_0/0.25)] sm:text-5xl">
              {day}
            </span>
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
