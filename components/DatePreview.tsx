"use client";

import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { isLocalDayKey, shiftLocalDayKey } from "@/lib/date";
import { setPreviewDateKey } from "@/lib/preview";

type Props = {
  /** The real local date, "YYYY-MM-DD". */
  realTodayKey: string;
  /** The previewed date, or null when showing the real date. */
  previewKey: string | null;
};

const iconButton =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-cream/80 transition-colors hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

export default function DatePreview({ realTodayKey, previewKey }: Props) {
  const shownKey = previewKey ?? realTodayKey;
  const go = (key: string) => setPreviewDateKey(key === realTodayKey ? null : key);

  return (
    <div
      role="group"
      aria-label="날짜 미리보기"
      className={`fixed right-3 top-3 z-30 flex items-center gap-0.5 rounded-full border py-0.5 pl-3 pr-1 text-sm shadow-lg shadow-black/30 backdrop-blur-md ${
        previewKey ? "border-apricot/70 bg-ink/80" : "border-white/15 bg-pine-deep/70"
      }`}
    >
      <CalendarDays aria-hidden className={`size-4 shrink-0 ${previewKey ? "text-apricot" : "text-cream/60"}`} />
      <span className={`ml-1.5 mr-1 hidden whitespace-nowrap sm:inline ${previewKey ? "text-apricot" : "text-cream/60"}`}>
        {previewKey ? "미리보기 중" : "날짜 미리보기"}
      </span>

      <button type="button" aria-label="하루 전" onClick={() => go(shiftLocalDayKey(shownKey, -1))} className={iconButton}>
        <ChevronLeft aria-hidden className="size-4" />
      </button>
      <input
        type="date"
        aria-label="미리 볼 날짜"
        value={shownKey}
        onChange={(event) => {
          if (isLocalDayKey(event.target.value)) go(event.target.value);
        }}
        className="h-9 w-[8.5rem] rounded-md bg-transparent px-1 text-center text-cream [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      />
      <button type="button" aria-label="하루 뒤" onClick={() => go(shiftLocalDayKey(shownKey, 1))} className={iconButton}>
        <ChevronRight aria-hidden className="size-4" />
      </button>

      {previewKey && (
        <button type="button" aria-label="미리보기 끄고 오늘로" onClick={() => setPreviewDateKey(null)} className={iconButton}>
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}
