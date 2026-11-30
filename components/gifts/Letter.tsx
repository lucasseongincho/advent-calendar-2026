import type { LetterGift } from "@/lib/gifts";

export default function Letter({ gift }: { gift: LetterGift }) {
  const paragraphs = gift.body.split(/\n{2,}/);

  return (
    <div className="rounded-lg border border-cream-dark bg-[repeating-linear-gradient(transparent,transparent_31px,rgb(179_38_45/0.14)_32px)] bg-[position:0_1rem] px-5 py-4 font-serif text-[1.05rem] leading-8 text-ink">
      {paragraphs.map((paragraph, i) => (
        <p key={i} className="whitespace-pre-line [&:not(:first-child)]:mt-8">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
