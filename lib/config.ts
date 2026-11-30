// When true, every door can be opened regardless of today's date.
// Set false for production so doors unlock day by day in December.
export const TEST_MODE = false;

export const TOTAL_DAYS = 25;

export const STORAGE_KEYS = {
  order: "advent-order-v1",
  opened: "advent-opened-v1",
  couponsUsed: "advent-coupons-used-v1",
} as const;
