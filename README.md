# 12월의 작은 선물들 · Advent Calendar

Next.js (App Router) + Tailwind CSS advent calendar with 25 doors in date order, Dec 1–25.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

- **Edit gifts:** `lib/gifts.ts` → `GIFTS` (letter / photo / music / coupon; see the comment block at the top).
  Photo files go in `public/gifts/`; remote image hosts must be added to `images.remotePatterns` in `next.config.ts`.
- **Opened tiles** show the gift itself: coupons as a red ticket, photos fill the tile, letters as letter paper. Tap an opened tile for details.
- **Date locking:** `lib/config.ts` → `TEST_MODE`. `true` opens every door; set `false` for production.
- **Date preview:** on `npm run dev`, open `/?date=2026-12-05` or use the ◀ ▶ control (top right) to treat any date as today. Off on the deployed site unless `DATE_PREVIEW_IN_PRODUCTION` is `true` in `lib/config.ts`.
- **Reset progress:** clear the `advent-opened-v1` and `advent-coupons-used-v1` localStorage keys.
- **Deploy:** push to GitHub and import the repo at vercel.com/new, or run `npx vercel --prod`.
