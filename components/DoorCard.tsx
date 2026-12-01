"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Heart, Lock, Music } from "lucide-react";
import type { Gift, GiftType } from "@/lib/gifts";
import { FINALE } from "@/lib/finale";

/** `pending` = date not known yet (server render / hydration, TEST_MODE off). */
export type DoorStatus = "pending" | "locked" | "unlocked" | "opened";

/** Tile size in the bento grid: 1x1, 2x1 or 2x2. */
export type DoorSize = "single" | "wide" | "large";

/** Finale: this tile shows the piece of the photo at its grid position. */
export type PuzzlePiece = { col: number; row: number; animate: boolean; delayMs: number };

const PHOTO_RATIO = FINALE.photo.height / FINALE.photo.width;

const SWING_MS = 1100; // matches the door-swing animation in globals.css
const REVEAL_PAUSE_MS = 600; // let the revealed gift be seen before the popup opens

const TYPE_LABELS: Record<GiftType, string> = {
  letter: "NOTE",
  photo: "PHOTO",
  music: "MUSIC",
  coupon: "GIFT",
  quiz: "QUIZ",
};

const NUMBER_SIZES: Record<DoorSize, string> = {
  single: "text-[1.4rem] sm:text-5xl",
  wide: "text-[1.4rem] sm:text-5xl",
  large: "text-6xl sm:text-[9rem]",
};

type Props = {
  day: number;
  size: DoorSize;
  gift: Gift;
  status: DoorStatus;
  isToday: boolean;
  couponUsed: boolean;
  /** Set during and after the finale: show this tile's slice of the photo. */
  puzzle?: PuzzlePiece;
  /** Called when the door has finished swinging open for the first time. */
  onReveal: (day: number) => void;
  /** Called to show a gift's details: after the first reveal, and when an opened tile is tapped. */
  onOpen: (day: number, trigger: HTMLButtonElement) => void;
  onLocked: (day: number) => void;
};

export default function DoorCard({ day, size, gift, status, isToday, couponUsed, puzzle, onReveal, onOpen, onLocked }: Props) {
  const [swinging, setSwinging] = useState(false);
  const [justRevealed, setJustRevealed] = useState(false);
  const [shaking, setShaking] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const locked = status === "locked";
  const opened = status === "opened";
  const large = size === "large";
  const radius = large ? "rounded-[1.4rem] sm:rounded-[2.2rem]" : "rounded-2xl sm:rounded-[1.6rem]";

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (status === "pending" || swinging) return;
    if (locked) {
      setShaking(true);
      onLocked(day);
      return;
    }
    if (opened) {
      onOpen(day, event.currentTarget);
      return;
    }
    // First open: swing the door away, let the tile become the gift, then show
    // the details in the popup.
    const button = event.currentTarget;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSwinging(true);
    timers.current.push(
      window.setTimeout(
        () => {
          setSwinging(false);
          setJustRevealed(true);
          onReveal(day);
          timers.current.push(window.setTimeout(() => onOpen(day, button), reduceMotion ? 0 : REVEAL_PAUSE_MS));
        },
        reduceMotion ? 0 : SWING_MS,
      ),
    );
  };

  const stateLabel = locked ? "잠김" : opened ? `열림, ${gift.title}` : "열림";

  // Frosted glass door colors.
  const glass = locked
    ? "border-white/12 bg-[linear-gradient(160deg,rgb(255_255_255/0.08),rgb(8_18_13/0.5)_60%)] text-cream/70 before:opacity-15"
    : isToday
      ? "border-apricot-light/80 bg-[linear-gradient(160deg,rgb(252_212_186/0.7),rgb(246_179_142/0.45)_60%,rgb(250_198_166/0.6))] text-ink"
      : "border-white/30 bg-[linear-gradient(160deg,rgb(255_255_255/0.22),rgb(255_255_255/0.06)_60%,rgb(255_255_255/0.12))] text-cream group-hover:bg-white/15";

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
        {/* Behind the door: the gift itself once opening starts, a warm dark scene before that */}
        <span className={`absolute inset-0 ${puzzle && opened ? "" : "overflow-hidden"} ${radius}`}>
          {opened && puzzle ? (
            <span
              data-animate={puzzle.animate}
              data-flipped={!puzzle.animate}
              style={{ "--flip-delay": `${puzzle.delayMs}ms` } as React.CSSProperties}
              className={`flip-card absolute inset-0 ${radius}`}
            >
              <span className={`flip-face absolute inset-0 overflow-hidden ${radius}`}>
                <GiftFace gift={gift} large={large} couponUsed={couponUsed} />
              </span>
              <span
                className={`flip-face flip-back absolute inset-0 overflow-hidden bg-pine-deep bg-no-repeat ${radius}`}
                style={photoSlice(puzzle)}
              />
            </span>
          ) : opened || swinging ? (
            <span
              onAnimationEnd={(event) => {
                event.stopPropagation();
                setJustRevealed(false);
              }}
              className={`absolute inset-0 ${justRevealed ? "motion-safe:animate-reveal" : ""}`}
            >
              <GiftFace gift={gift} large={large} couponUsed={couponUsed} />
            </span>
          ) : (
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_125%,rgb(232_168_58/0.6),transparent_65%),linear-gradient(180deg,#0f2219,#1f3d2e)]" />
          )}

          {/* Shadow the swinging door casts across the tile */}
          {swinging && (
            <span aria-hidden className="door-cast-shadow absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-black/55 to-transparent" />
          )}
        </span>

        {/* The frosted-glass door. Gone once open: it swings all the way and disappears. */}
        {!opened && (
          <span
            data-swinging={swinging}
            className={`door-panel frost absolute inset-0 overflow-hidden border backdrop-blur-[5px] transition-colors ${radius} ${glass}`}
          >
            <span
              className={`absolute flex items-center gap-1.5 font-label uppercase leading-none tracking-[0.18em] ${
                large ? "left-4 top-4 text-[11px] sm:left-7 sm:top-7 sm:text-sm" : "left-2 top-2 text-[7px] sm:left-4 sm:top-4 sm:text-xs"
              } ${isToday ? "text-ink/75" : "opacity-75"}`}
            >
              {TYPE_LABELS[gift.type]}
              {isToday && !locked && (
                <span
                  className={`rounded-full bg-ink/80 px-1.5 py-0.5 font-sans tracking-normal text-apricot-light ${large ? "" : "hidden sm:inline"}`}
                >
                  오늘
                </span>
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

            {/* Half-circle notch on the right edge, like a finger pull */}
            <span
              aria-hidden
              className={`absolute right-0 top-1/2 aspect-square -translate-y-1/2 translate-x-1/2 rounded-full border border-white/10 bg-black/30 shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)] ${
                large ? "h-[22%]" : "h-[44%]"
              }`}
            />
          </span>
        )}
      </span>
    </button>
  );
}

/**
 * The background that shows this tile's piece of the finale photo. The photo is
 * sized to cover the whole grid (full width, cropped top/bottom around
 * FINALE.focusY) and shifted by the tile's column/row, using the grid's own
 * measurements from globals.css (.bento).
 */
function photoSlice({ col, row }: PuzzlePiece): React.CSSProperties {
  const photoHeight = `(100cqw * ${PHOTO_RATIO})`;
  return {
    backgroundImage: `url(${FINALE.photo.src})`,
    backgroundSize: `100cqw calc(${photoHeight})`,
    backgroundPosition: `calc(${col} * -1 * (var(--cell-w) + var(--gap))) calc(${row} * -1 * (var(--cell-h) + var(--gap)) - (${photoHeight} - var(--grid-h)) * ${FINALE.focusY})`,
  };
}

/** What an opened tile shows: the coupon, the photo, or a letter-paper note. */
function GiftFace({ gift, large, couponUsed }: { gift: Gift; large: boolean; couponUsed: boolean }) {
  switch (gift.type) {
    case "coupon":
      return (
        <span className="absolute inset-0 flex items-center justify-center bg-berry shadow-[inset_0_0_18px_rgb(0_0_0/0.3)]">
          <span
            aria-hidden
            className={`absolute border border-dashed border-cream/50 ${
              large ? "inset-3 rounded-[1rem] sm:inset-5 sm:rounded-[1.6rem]" : "inset-1.5 rounded-xl sm:inset-2.5 sm:rounded-[1.1rem]"
            }`}
          />
          <span
            className={`relative line-clamp-2 px-3 text-center font-bold leading-snug text-cream ${large ? "text-base sm:text-2xl" : "text-[9px] sm:text-sm"} ${
              couponUsed ? "opacity-60" : ""
            }`}
          >
            {gift.title}
          </span>
          {couponUsed && (
            <span
              className={`absolute rotate-12 rounded-sm border border-gold bg-berry px-1 font-bold leading-tight text-gold ${
                large ? "right-5 top-5 text-sm sm:right-8 sm:top-8" : "right-1.5 top-1 text-[6px] sm:right-3 sm:top-2.5 sm:text-[10px]"
              }`}
            >
              사용 완료
            </span>
          )}
        </span>
      );
    case "photo":
      return (
        <Image
          src={gift.imageUrl}
          alt=""
          fill
          sizes={large ? "(max-width: 672px) 50vw, 336px" : "(max-width: 672px) 25vw, 168px"}
          className="object-cover"
        />
      );
    case "music":
      return (
        <span className="absolute inset-0 flex items-center justify-center bg-ink">
          <Music aria-hidden className={`text-gold-light ${large ? "size-12" : "size-5 sm:size-7"}`} strokeWidth={1.5} />
        </span>
      );
    case "quiz":
      return (
        <span className="absolute inset-0 flex items-center justify-center bg-pine-light">
          <span
            aria-hidden
            className={`font-display font-bold leading-none text-gold-light ${large ? "text-6xl sm:text-8xl" : "text-xl sm:text-4xl"}`}
          >
            ?
          </span>
        </span>
      );
    case "letter":
      return (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-cream bg-[repeating-linear-gradient(transparent,transparent_9px,rgb(179_38_45/0.12)_10px)] sm:bg-[repeating-linear-gradient(transparent,transparent_15px,rgb(179_38_45/0.12)_16px)]">
          <Heart aria-hidden className={`text-berry ${large ? "size-9 sm:size-12" : "size-4 sm:size-6"}`} strokeWidth={1.6} />
          {large && <span className="px-4 text-center font-serif text-sm text-ink sm:text-lg">{gift.title}</span>}
        </span>
      );
  }
}
