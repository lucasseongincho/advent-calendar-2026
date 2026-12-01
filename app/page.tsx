import { Sparkles } from "lucide-react";
import CalendarGrid from "@/components/CalendarGrid";
import Snowfall from "@/components/Snowfall";

export default function Home() {
  return (
    <>
      <Snowfall />
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <header className="mb-8 text-center sm:mb-12">
          <p className="mb-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gold">
            <Sparkles aria-hidden className="size-3.5" />
            Advent Calendar
            <Sparkles aria-hidden className="size-3.5" />
          </p>
          <h1 className="font-display text-4xl font-bold text-cream sm:text-5xl">{"Sunnie's Christmas Countdown"}</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/75 sm:text-base">
            선희야! 이거 보고 12월 한달동안이라도 하루시작할때 행복하게 시작했으면 좋겠어.
          </p>
        </header>

        <CalendarGrid />

        <footer className="mt-12 text-center text-xs text-cream/50">
          Merry Christmas &amp; Happy New Year
        </footer>
      </main>
    </>
  );
}
