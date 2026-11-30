"use client";

import { useEffect } from "react";

export type ToastMessage = { id: number; lines: readonly string[] };

const DISMISS_AFTER_MS = 2500;

type Props = { message: ToastMessage | null; onDismiss: () => void };

export default function Toast({ message, onDismiss }: Props) {
  const id = message?.id;

  useEffect(() => {
    if (id === undefined) return;
    const timer = window.setTimeout(onDismiss, DISMISS_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [id, onDismiss]);

  // The live region stays mounted so screen readers announce each new message.
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
    >
      {message && (
        <div
          key={message.id}
          className="paper-grain motion-safe:animate-toast-in max-w-sm rounded-xl border border-gold/60 bg-cream px-5 py-3.5 text-center text-ink shadow-2xl shadow-black/40"
        >
          {message.lines.map((line, i) => (
            <p key={i} className={i === 0 ? "font-serif font-bold" : "mt-1 text-sm text-ink/75"}>
              {line}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
