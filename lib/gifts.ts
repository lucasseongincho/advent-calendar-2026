// ─────────────────────────────────────────────────────────────────────────────
// 선물 내용 편집하기 (How to edit the gifts)
//
// GIFTS maps each day (1–25) to one gift. Every gift has a `type`, and the
// other fields depend on that type:
//
//   letter → { title, body }                       편지. body의 빈 줄은 문단 구분이 됩니다.
//   photo  → { title, imageUrl, caption }          사진. /public 안의 파일("/gifts/x.jpg")
//                                                   또는 next.config.ts의 remotePatterns에
//                                                   등록된 원격 주소를 쓸 수 있어요.
//   music  → { title, youtubeUrl, note }           유튜브 노래. watch?v=, youtu.be/, shorts/,
//                                                   embed/ 형식의 주소를 모두 지원해요.
//   coupon → { title, description, validUntil? }   쿠폰. "사용하기"를 누르면 사용 완료로 저장돼요.
//
// Any gift may also include an optional `link: { url, label }` button
// (http/https URLs only).
//
// All text is rendered as plain text — HTML in these strings is never executed.
// TypeScript will flag a missing field or a typo in `type` at build time.
// ─────────────────────────────────────────────────────────────────────────────

export type GiftLink = { url: string; label: string };

type GiftBase = { title: string; link?: GiftLink };

export type LetterGift = GiftBase & { type: "letter"; body: string };
export type PhotoGift = GiftBase & { type: "photo"; imageUrl: string; caption: string };
export type MusicGift = GiftBase & { type: "music"; youtubeUrl: string; note: string };
export type CouponGift = GiftBase & { type: "coupon"; description: string; validUntil?: string };

export type Gift = LetterGift | PhotoGift | MusicGift | CouponGift;
export type GiftType = Gift["type"];

export const GIFTS: Record<number, Gift> = {
  1: {
    type: "letter",
    title: "12월의 첫날에",
    body: "안녕, 오늘부터 매일 작은 문을 하나씩 열어 볼 거야.\n\n대단한 건 없지만, 하루하루 조금씩 웃을 수 있는 이유가 되었으면 좋겠어. 올해도 정말 고생 많았어.\n\n25일까지, 같이 천천히 걸어가자.",
  },
  2: {
    type: "music",
    title: "겨울을 여는 노래",
    youtubeUrl: "https://www.youtube.com/watch?v=yXQViqx6GMY",
    note: "12월이 되면 꼭 한 번은 들어야 하는 노래. 볼륨 조금 올려도 괜찮아!",
  },
  3: {
    type: "coupon",
    title: "따뜻한 코코아 한 잔",
    description: "추운 날, 이 쿠폰을 내밀면 마시멜로 듬뿍 올린 코코아를 만들어 줄게요.",
    validUntil: "2026-12-31",
  },
  4: {
    type: "photo",
    title: "눈 내리는 마을",
    imageUrl: "/gifts/snowy-village.svg",
    caption: "창문마다 불이 켜진 작은 마을. 언젠가 이런 곳으로 같이 여행 가자.",
  },
  5: {
    type: "letter",
    title: "고마운 것들",
    body: "아침에 먼저 연락해 주는 것, 내 얘기를 끝까지 들어 주는 것, 별것 아닌 일에도 크게 웃어 주는 것.\n\n당연하게 느껴질까 봐 오늘은 꼭 적어 두고 싶었어. 고마워.",
  },
  6: {
    type: "coupon",
    title: "설거지 면제권",
    description: "오늘 설거지는 제가 할게요. 소파에 앉아서 쉬기만 하세요.",
  },
  7: {
    type: "music",
    title: "지난 크리스마스",
    youtubeUrl: "https://youtu.be/E8gmARGvPlI",
    note: "조금 쓸쓸한데 이상하게 따뜻해지는 노래. 창밖 보면서 들어 봐.",
  },
  8: {
    type: "photo",
    title: "코코아와 담요",
    imageUrl: "/gifts/cocoa.svg",
    caption: "이번 겨울의 목표: 담요 속에서 코코아 마시며 영화 보기.",
  },
  9: {
    type: "letter",
    title: "작은 비밀 하나",
    body: "사실 이 달력을 만들면서 제일 오래 고민한 건 매일 어떤 말을 할까였어.\n\n그런데 결국 하고 싶은 말은 늘 비슷하더라. 오늘도 수고했고, 보고 싶어.",
  },
  10: {
    type: "coupon",
    title: "영화 고르기 우선권",
    description: "다음 영화는 무조건 당신이 고르기. 반대 의견은 받지 않습니다.",
    validUntil: "2027-01-31",
  },
  11: {
    type: "music",
    title: "눈이 오면 좋겠다",
    youtubeUrl: "https://www.youtube.com/watch?v=mN7LW0Y00kE",
    note: "Let it snow! 오늘 정말 눈이 오면 바로 나가서 눈사람 만들기.",
  },
  12: {
    type: "letter",
    title: "반쯤 왔어",
    body: "벌써 12일이야. 시간이 이렇게 빨리 가는 줄 몰랐어.\n\n남은 날들도 하나씩 열어 보면서, 우리가 함께 보낸 올해를 천천히 돌아보자.",
    link: { url: "https://ko.wikipedia.org/wiki/대림절", label: "대림절 이야기 읽어 보기" },
  },
  13: {
    type: "photo",
    title: "우리 트리",
    imageUrl: "/gifts/tree.svg",
    caption: "올해 트리에는 꼭 별 장식을 제일 위에 달자. 별은 네가 다는 걸로!",
  },
  14: {
    type: "coupon",
    title: "어깨 마사지 10분",
    description: "타이머 맞춰서 정확히 10분. 아니, 기분 좋으면 15분까지.",
  },
  15: {
    type: "music",
    title: "산타에게 묻고 싶은 것",
    youtubeUrl: "https://www.youtube.com/watch?v=nlR0MkrRklg",
    note: "신나는 노래 하나. 출근길이나 등굣길에 들으면 딱이야.",
  },
  16: {
    type: "letter",
    title: "올해의 장면들",
    body: "올해 가장 좋았던 장면을 떠올려 보면, 대단한 여행보다 평범한 저녁이 더 많이 생각나.\n\n같이 밥 먹고, 산책하고, 별것 아닌 얘기로 웃던 시간들. 내년에도 그런 날이 많았으면 좋겠어.",
  },
  17: {
    type: "coupon",
    title: "아침 식사 배달",
    description: "주말 아침, 침대까지 토스트와 커피를 배달해 드립니다.",
    validUntil: "2027-02-28",
  },
  18: {
    type: "photo",
    title: "촛불 세 개",
    imageUrl: "/gifts/candles.svg",
    caption: "조용한 밤에 켜 두는 작은 불빛. 일주일만 지나면 크리스마스야.",
  },
  19: {
    type: "music",
    title: "크리스마스 분위기",
    youtubeUrl: "https://www.youtube.com/watch?v=QJ5DOWPGxwg",
    note: "거리마다 크리스마스 느낌이 날 때쯤 듣기 좋은 노래.",
  },
  20: {
    type: "letter",
    title: "다섯 밤 남았어",
    body: "이제 정말 얼마 안 남았다.\n\n크리스마스에 뭘 하고 싶은지 생각해 둬. 이번엔 네가 하고 싶은 거 전부 다 하자.",
  },
  21: {
    type: "coupon",
    title: "소원 들어주기 1회",
    description: "무엇이든 하나. (단, 상식적인 범위 안에서요!)",
    validUntil: "2027-12-24",
  },
  22: {
    type: "photo",
    title: "동지 밤",
    imageUrl: "/gifts/snowy-village.svg",
    caption: "일 년 중 밤이 가장 긴 날. 그래서 이야기도 제일 길게 나눌 수 있는 날.",
  },
  23: {
    type: "music",
    title: "크리스마스가 오고 있어",
    youtubeUrl: "https://www.youtube.com/watch?v=YvI_FNrczzQ",
    note: "잔잔한 피아노 트리오. 불 끄고 트리 조명만 켜고 들어 봐.",
  },
  24: {
    type: "letter",
    title: "크리스마스 이브",
    body: "내일이면 크리스마스야. 오늘 밤은 일찍 자야 산타가 온대.\n\n그래도 잠들기 전에 하나만 말할게. 올 한 해 곁에 있어 줘서 정말 고마워.",
  },
  25: {
    type: "letter",
    title: "메리 크리스마스",
    body: "드디어 25일! 마지막 문까지 열어 줘서 고마워.\n\n이 작은 달력이 매일 조금씩 기다릴 이유가 되었기를. 메리 크리스마스, 그리고 새해에도 잘 부탁해.",
    link: { url: "https://www.youtube.com/watch?v=94Ye-3C1FC8", label: "마지막 노래 한 곡 더" },
  },
};

export function getGift(day: number): Gift | undefined {
  return GIFTS[day];
}

/** Returns the URL only if it parses as http(s); blocks javascript:, data:, etc. */
export function toSafeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"]);

/**
 * Extracts an 11-character video ID from the common YouTube URL shapes:
 * watch?v=ID, youtu.be/ID, /embed/ID, /shorts/ID, /live/ID. Returns null otherwise.
 */
export function parseYouTubeId(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  let candidate: string | null = null;
  if (url.hostname === "youtu.be") {
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (YOUTUBE_HOSTS.has(url.hostname) || url.hostname === "www.youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      candidate = url.searchParams.get("v");
    } else {
      const [, kind, id] = url.pathname.split("/");
      if (kind === "embed" || kind === "shorts" || kind === "live") candidate = id ?? null;
    }
  }

  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
}
