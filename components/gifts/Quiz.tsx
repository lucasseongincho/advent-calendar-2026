"use client";

import { Check, X } from "lucide-react";
import type { QuizGift } from "@/lib/gifts";
import { STORAGE_KEYS } from "@/lib/config";
import { useLocalStorage } from "@/lib/storage";

type Answers = Record<string, number>;

const NO_ANSWERS: Answers = {};

function isAnswers(value: unknown): value is Answers {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((n) => Number.isInteger(n))
  );
}

export default function Quiz({ day, gift }: { day: number; gift: QuizGift }) {
  const [answers, setAnswers] = useLocalStorage(STORAGE_KEYS.quizAnswers, NO_ANSWERS, isAnswers);
  const picked = answers[day];
  const answered = picked !== undefined && picked >= 0 && picked < gift.choices.length;
  const correct = answered && picked === gift.answer;

  return (
    <div>
      <p className="font-serif text-lg leading-relaxed text-ink">{gift.question}</p>

      <ul className="mt-4 grid gap-2.5">
        {gift.choices.map((choice, i) => {
          const isAnswer = i === gift.answer;
          const isPicked = i === picked;
          const state = !answered
            ? "border-ink/20 bg-white/40 hover:border-berry hover:bg-berry/5"
            : isAnswer
              ? "border-pine bg-pine text-cream"
              : isPicked
                ? "border-berry bg-berry/10 text-berry line-through"
                : "border-ink/10 text-ink/45";

          return (
            <li key={i}>
              <button
                type="button"
                onClick={answered ? undefined : () => setAnswers((prev) => ({ ...prev, [day]: i }))}
                aria-disabled={answered}
                aria-pressed={answered ? isPicked : undefined}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border-2 px-4 py-2.5 text-left font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold aria-disabled:cursor-default ${state}`}
              >
                <span>{choice}</span>
                {answered && isAnswer && <Check aria-hidden className="size-5 shrink-0" />}
                {answered && isPicked && !isAnswer && <X aria-hidden className="size-5 shrink-0" />}
              </button>
            </li>
          );
        })}
      </ul>

      {answered && (
        <div role="status" className="mt-5 rounded-lg border border-cream-dark bg-cream-dark/40 px-4 py-3">
          <p className={`font-display text-lg font-bold ${correct ? "text-pine" : "text-berry"}`}>
            {correct ? "정답! 역시 선희 🎉" : `아쉽다! 정답은 "${gift.choices[gift.answer]}"`}
          </p>
          {gift.note && <p className="mt-1.5 font-serif leading-relaxed text-ink">{gift.note}</p>}
        </div>
      )}
    </div>
  );
}
