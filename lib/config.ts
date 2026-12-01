// When true, every door can be opened regardless of today's date.
// Set false for production so doors unlock day by day in December.
export const TEST_MODE = false;

// Date preview (?date=2026-12-05, or the ◀ ▶ control on the page) always works
// on `npm run dev`. Set true to also allow it on the deployed site; keep it false
// for the real thing, or anyone could add ?date=2026-12-25 and open every door.
export const DATE_PREVIEW_IN_PRODUCTION = false;

export const TOTAL_DAYS = 25;

export const STORAGE_KEYS = {
  opened: "advent-opened-v1",
  couponsUsed: "advent-coupons-used-v1",
  quizAnswers: "advent-quiz-answers-v1",
} as const;
