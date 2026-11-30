import { Check, Scissors, Ticket } from "lucide-react";
import type { CouponGift } from "@/lib/gifts";

function formatValidUntil(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const [, year, month, date] = match;
  return `${year}년 ${Number(month)}월 ${Number(date)}일까지`;
}

type Props = { gift: CouponGift; used: boolean; onUse: () => void };

export default function Coupon({ gift, used, onUse }: Props) {
  return (
    <div>
      <div className="ticket relative bg-berry px-7 py-6 text-cream shadow-lg">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold-light">
          <Ticket aria-hidden className="size-4" />
          Coupon
        </div>
        <p className="mt-3 font-serif text-lg leading-relaxed">{gift.description}</p>

        <div className="relative my-4 border-t-2 border-dashed border-cream/50">
          <Scissors aria-hidden className="absolute -top-2.5 left-0 size-4 -scale-x-100 bg-berry text-cream/70" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-cream/85">
          <span>{gift.validUntil ? formatValidUntil(gift.validUntil) : "기한 없음"}</span>
          <span className="font-display italic text-gold-light">Merry Christmas</span>
        </div>

        {used && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-6 top-5 rotate-12 rounded-md border-[3px] border-gold px-2.5 py-1 font-display text-lg font-bold tracking-widest text-gold"
          >
            USED
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={used ? undefined : onUse}
        // aria-disabled (not disabled) keeps keyboard focus on the button after use.
        aria-disabled={used}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-pine px-5 font-bold text-cream transition-colors hover:not-aria-disabled:bg-pine-light focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold aria-disabled:cursor-default aria-disabled:bg-ink/15 aria-disabled:text-ink/60"
      >
        {used ? (
          <>
            <Check aria-hidden className="size-4" /> 사용 완료
          </>
        ) : (
          "사용하기"
        )}
      </button>
    </div>
  );
}
