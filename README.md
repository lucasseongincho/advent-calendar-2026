# 12월의 작은 선물들 · Advent Calendar

Next.js (App Router) + Tailwind CSS advent calendar with 25 doors, Dec 1–25.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

- **Edit gifts:** `lib/gifts.ts` → `GIFTS` (letter / photo / music / coupon; see the comment block at the top).
  Photo files go in `public/gifts/`; remote image hosts must be added to `images.remotePatterns` in `next.config.ts`.
- **Date locking:** `lib/config.ts` → `TEST_MODE`. `true` opens every door; set `false` for production.
- **Reset progress:** clear the `advent-order-v1`, `advent-opened-v1`, `advent-coupons-used-v1` localStorage keys.
- **Deploy:** push to GitHub and import the repo at vercel.com/new, or run `npx vercel --prod`.
