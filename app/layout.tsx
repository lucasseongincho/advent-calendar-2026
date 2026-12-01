import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, DM_Mono, Gowun_Batang, Gowun_Dodum, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "700"],
});

// Door numbers.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
});

// Small uppercase tile labels (NOTE, GIFT).
const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: "500",
});

// Korean-capable fonts. Google serves Hangul in unicode-range slices,
// so only the glyphs actually used are downloaded.
const gowunBatang = Gowun_Batang({
  variable: "--font-gowun-batang",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
});

const gowunDodum = Gowun_Dodum({
  variable: "--font-gowun-dodum",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

// The tab title stays in English; link previews (KakaoTalk, iMessage, ...) read
// the Open Graph title and description below.
export const metadata: Metadata = {
  title: "Sunnie's Christmas Countdown",
  description: "선희야! 이거 보고 12월 한달동안이라도 하루시작할때 행복하게 시작했으면 좋겠어.",
  openGraph: {
    title: "선희 잼컨",
    description: "선희야! 이거 보고 12월 한달동안이라도 하루시작할때 행복하게 시작했으면 좋겠어.",
    type: "website",
    locale: "ko_KR",
  },
  twitter: {
    card: "summary",
    title: "선희 잼컨",
    description: "선희야! 이거 보고 12월 한달동안이라도 하루시작할때 행복하게 시작했으면 좋겠어.",
  },
};

export const viewport: Viewport = {
  themeColor: "#14291f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${playfair.variable} ${bodoni.variable} ${dmMono.variable} ${gowunBatang.variable} ${gowunDodum.variable} h-full antialiased`}
    >
      <body className="page-grain min-h-full">{children}</body>
    </html>
  );
}
