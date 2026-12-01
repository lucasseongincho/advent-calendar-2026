"use client";

import { useCallback, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { toSafeHttpUrl, type Gift } from "@/lib/gifts";
import Letter from "@/components/gifts/Letter";
import Photo from "@/components/gifts/Photo";
import Music from "@/components/gifts/Music";
import Coupon from "@/components/gifts/Coupon";
import Quiz from "@/components/gifts/Quiz";

const TRANSITION_MS = 220;

const TYPE_LABELS: Record<Gift["type"], string> = {
  letter: "편지",
  photo: "사진",
  music: "음악",
  coupon: "쿠폰",
  quiz: "퀴즈",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), iframe, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Props = {
  day: number;
  gift: Gift;
  couponUsed: boolean;
  onUseCoupon: () => void;
  /** Called after the closing transition; the parent restores focus. */
  onClose: () => void;
};

export default function GiftModal({ day, gift, couponUsed, onUseCoupon, onClose }: Props) {
  const [shown, setShown] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const titleId = useId();

  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onClose, reduceMotion ? 0 : TRANSITION_MS);
  }, [onClose]);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      requestClose();
      return;
    }
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = dialogRef.current.contains(active);

    if (event.shiftKey && (active === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  });

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    closeButtonRef.current?.focus();

    // Scroll lock, compensating for the scrollbar so the page doesn't jump.
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, []);

  const link = gift.link ? { ...gift.link, url: toSafeHttpUrl(gift.link.url) } : null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px] transition-opacity duration-200 ease-out motion-reduce:transition-none ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`paper-grain relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-gold/70 bg-cream text-ink shadow-2xl shadow-black/60 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
          shown ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-ink/10 px-6 pb-4 pt-5">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-berry">
              12월 {day}일 · {TYPE_LABELS[gift.type]}
            </p>
            <h2 id={titleId} className="mt-1.5 font-display text-2xl font-bold leading-snug">
              {gift.title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => requestClose()}
            aria-label="닫기"
            className="-mr-2 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          {gift.type === "letter" && <Letter gift={gift} />}
          {gift.type === "photo" && <Photo gift={gift} />}
          {gift.type === "music" && <Music gift={gift} />}
          {gift.type === "coupon" && <Coupon gift={gift} used={couponUsed} onUse={onUseCoupon} />}
          {gift.type === "quiz" && <Quiz day={day} gift={gift} />}

          {link?.url && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-berry/40 px-4 text-sm font-bold text-berry transition-colors hover:bg-berry hover:text-cream focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
            >
              {link.label}
              <ExternalLink aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
