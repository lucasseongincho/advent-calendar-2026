"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Lock, Mail, Music, Ticket, Image as ImageIcon, type LucideIcon } from "lucide-react";
import type { GiftType } from "@/lib/gifts";

/** `pending` = date not known yet (server render / hydration, TEST_MODE off). */
export type DoorStatus = "pending" | "locked" | "unlocked" | "opened";

/** Tile size in the bento grid: 1x1, 2x1 or 2x2. */
export type DoorSize = "single" | "wide" | "large";

const SWING_MS = 850; // matches .door-panel transition in globals.css

const TYPE_ICONS: Record<GiftType, LucideIcon> = {
  letter: Mail,
  photo: ImageIcon,
  music: Music,
  coupon: Ticket,
};

const TYPE_LABELS: Record<GiftType, string> = {
  letter: "NOTE",
  photo: "PHOTO",
  music: "MUSIC",
  coupon: "GIFT",
};

const NUMBER_SIZES: Record<DoorSize, string> = {
  single: "text-[1.4rem] sm:text-5xl",
  wide: "text-[1.4rem] sm:text-5xl",
  large: "text-6xl sm:text-[9rem]",
};

type Props = {
  day: number;
  size: DoorSize;
  giftType: GiftType;
  status: DoorStatus;
  isToday: boolean;
  /** Photo shown in the window once the door is open. */
  windowPhoto?: string;
  onOpen: (day: number, trigger: HTMLButtonElement) => void;
  onLocked: (day: number) => void;
};

export default function DoorCard({ day, size, giftType, status, isToday, windowPhoto, onOpen, onLocked }: Props) {
  const [swinging, setSwinging] = useState(false);
  const [shaking, setShaking] = useState(false);
  const swingTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(swingTimer.current), []);

  const locked = status === "locked";
  const opened = status === "opened";
  const doorOpen = opened || swinging;
  const TypeIcon = TYPE_ICONS[giftType];
  const large = size === "large";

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
    ? "border-white/12 bg-[linear-gradient(160deg,rgb(255_255_255/0.08),rgb(8_18_13/0.5)_60%)] text-cream/70 before:opacity-15"
    : isToday
      ? "border-apricot-light/80 bg-[linear-gradient(160deg,rgb(252_212_186/0.7),rgb(246_179_142/0.45)_60%,rgb(250_198_166/0.6))] text-ink"
      : "border-white/30 bg-[linear-gradient(160deg,rgb(255_255_255/0.22),rgb(255_255_255/0.06)_60%,rgb(255_255_255/0.12))] text-cream group-hover:bg-white/15";

  const radius = large ? "rounded-[1.4rem] sm:rounded-[2.2rem]" : "rounded-2xl sm:rounded-[1.6rem]";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`12월 ${day}일 선물${isToday ? ", 오늘" : ""}, ${stateLabel}`}
      aria-disabled={locked || status === "pending" || undefined}
      className={`group door-frame relative block size-full min-h-11 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-pine ${radius} ${
        locked ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span
        onAnimationEnd={() => setShaking(false)}
        className={`relative block size-full ${radius} ${isToday ? "shadow-[0_0_26px_4px_rgb(246_179_142/0.45)]" : ""} ${
          shaking ? "motion-safe:animate-shake" : !locked && !swinging ? "motion-safe:group-hover:animate-wiggle-soft" : ""
        }`}
      >
        {/* The window behind the door: a photo, or a warm lit-window scene */}
        <span
          className={`absolute inset-0 overflow-hidden border-2 bg-pine-deep ${radius} ${
            opened ? (isToday ? "border-apricot" : "border-gold/70") : "border-pine-light"
          }`}
        >
          {windowPhoto ? (
            <Image
              src={windowPhoto}
              alt=""
              fill
              sizes={large ? "(max-width: 672px) 50vw, 336px" : "(max-width: 672px) 25vw, 168px"}
              className="object-cover"
            />
          ) : (
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_125%,rgb(232_168_58/0.6),transparent_65%),linear-gradient(180deg,#0f2219,#1f3d2e)]" />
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

          {opened && !windowPhoto && (
            <TypeIcon
              aria-hidden
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gold-light/90 ${large ? "size-10" : "size-5 sm:size-7"}`}
              strokeWidth={1.5}
            />
          )}
        </span>

        {/* The frosted-glass door, hinged on its left edge */}
        <span
          data-open={doorOpen}
          className={`door-panel frost absolute inset-0 overflow-hidden border backdrop-blur-[5px] transition-colors ${radius} ${glass}`}
        >
          {/* Label, lock and number fade out as the door opens */}
          <span className={`absolute inset-0 transition-opacity duration-300 ${doorOpen ? "opacity-0" : "opacity-100"}`}>
            <span
              className={`absolute flex items-center gap-1.5 font-label uppercase leading-none tracking-[0.18em] ${
                large ? "left-4 top-4 text-[11px] sm:left-7 sm:top-7 sm:text-sm" : "left-2 top-2 text-[7px] sm:left-4 sm:top-4 sm:text-xs"
              } ${isToday ? "text-ink/75" : "opacity-75"}`}
            >
              {TYPE_LABELS[giftType]}
              {isToday && !locked && (
                <span className={`rounded-full bg-ink/80 px-1.5 py-0.5 font-sans tracking-normal text-apricot-light ${large ? "" : "hidden sm:inline"}`}>오늘</span>
              )}
            </span>

            {locked && (
              <Lock
                aria-hidden
                className={`absolute ${large ? "right-5 top-4 size-4 sm:right-8 sm:top-7 sm:size-5" : "right-2 top-1.5 size-2.5 sm:right-4 sm:top-4 sm:size-4"}`}
                strokeWidth={2.2}
              />
            )}

            <span
              className={`absolute font-numeral font-medium leading-[0.8] [text-shadow:0_1px_6px_rgb(0_0_0/0.25)] ${NUMBER_SIZES[size]} ${
                large ? "bottom-5 left-4 sm:bottom-9 sm:left-7" : "bottom-1.5 left-2 sm:bottom-3.5 sm:left-4"
              }`}
            >
              {day}
            </span>
          </span>

          {/* Half-circle notch on the right edge, like a finger pull */}
          <span
            aria-hidden
            className={`absolute right-0 top-1/2 aspect-square -translate-y-1/2 translate-x-1/2 rounded-full border border-white/10 bg-black/30 shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)] ${
              large ? "h-[22%]" : "h-[44%]"
            }`}
          />
        </span>
      </span>
    </button>
  );
}
