"use client";

import { useEffect, useRef, useState } from "react";
import { Gift, Lock, Mail, Music, Ticket, Image as ImageIcon, type LucideIcon } from "lucide-react";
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
  onOpen: (day: number, trigger: HTMLButtonElement) => void;
  onLocked: (day: number) => void;
};

export default function DoorCard({ day, giftType, status, onOpen, onLocked }: Props) {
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

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`12월 ${day}일 선물, ${stateLabel}`}
      aria-disabled={locked || status === "pending" || undefined}
      className={`group door-frame relative block aspect-[4/5] min-h-11 w-full rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-pine ${
        locked ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span
        onAnimationEnd={() => setShaking(false)}
        className={`relative block size-full rounded-xl ${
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
              ? "border-gold bg-[radial-gradient(circle_at_center,#3a3216_0%,#1b2a1c_70%)] motion-safe:animate-glow"
              : "border-pine-light bg-pine-deep"
          }`}
        >
          <TypeIcon aria-hidden className="size-6 text-gold sm:size-7" strokeWidth={1.6} />
          <span className="font-display text-lg font-bold text-gold-light sm:text-xl">{day}</span>
        </span>

        {/* The door itself */}
        <span
          data-open={doorOpen}
          className={`door-panel paper-grain absolute inset-0 overflow-hidden rounded-xl border border-cream-dark bg-cream shadow-lg shadow-black/30 ${
            locked ? "opacity-55 saturate-50" : ""
          }`}
        >
          {/* Gift-box ribbon */}
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-berry/85 sm:w-4" />
          <span aria-hidden className="absolute inset-x-0 top-[38%] h-3 bg-berry/85 sm:h-4" />
          <Gift
            aria-hidden
            className="absolute left-1/2 top-[38%] size-7 -translate-x-1/2 -translate-y-[calc(50%-0.375rem)] text-gold sm:size-8"
            strokeWidth={1.8}
          />

          <span className="absolute inset-x-0 bottom-[12%] flex justify-center">
            <span className="rounded-md bg-cream/90 px-2 py-0.5 font-display text-2xl font-bold leading-none text-berry sm:text-3xl">
              {day}
            </span>
          </span>

          {/* Door knob */}
          <span aria-hidden className="absolute right-2 top-1/2 size-2 rounded-full bg-gold shadow-inner sm:size-2.5" />

          {locked && (
            <span className="absolute right-1.5 top-1.5 rounded-full bg-ink/80 p-1.5 text-cream">
              <Lock aria-hidden className="size-3.5 sm:size-4" />
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
