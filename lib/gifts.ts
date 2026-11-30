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
// Window photo: once a door is opened it stays open as a little window. Add
// `windowPhoto: "/windows/5.jpg"` to a day to show that photo in its window
// (put the file in public/windows/). Without one, a warm default scene is shown.
//
// All text is rendered as plain text — HTML in these strings is never executed.
// TypeScript will flag a missing field or a typo in `type` at build time.
// ─────────────────────────────────────────────────────────────────────────────

export type GiftLink = { url: string; label: string };

type GiftBase = { title: string; link?: GiftLink; windowPhoto?: string };

export type LetterGift = GiftBase & { type: "letter"; body: string };
export type PhotoGift = GiftBase & { type: "photo"; imageUrl: string; caption: string };
export type MusicGift = GiftBase & { type: "music"; youtubeUrl: string; note: string };
export type CouponGift = GiftBase & { type: "coupon"; description: string; validUntil?: string };

export type Gift = LetterGift | PhotoGift | MusicGift | CouponGift;
export type GiftType = Gift["type"];

export const GIFTS: Record<number, Gift> = {
  1: {
    type: "letter",
    title: "첫 번째 문",
    body: "25일 동안 매일 작은 거 하나씩 준비해 봤어.\n\n대단한 건 아니니까 기대는 조금만 하고, 그래도 매일 하나씩 열어 봐 줘.",
  },
  2: {
    type: "coupon",
    title: "카페 한 잔",
    description: "가 보고 싶었던 카페 아무 데나. 음료는 내가 살게. 케이크 추가도 허용.",
    validUntil: "2027-01-31",
  },
  3: {
    type: "letter",
    title: "요즘 자주 있는 일",
    body: "핸드폰 알림이 울리면 혹시 너일까 하고 먼저 보게 돼.\n\n아니면 조금 아쉽고.",
  },
  4: {
    type: "coupon",
    title: "메뉴 결정권",
    description: "\"아무거나\"는 금지. 먹고 싶은 거 말하면 바로 거기로 갑니다.",
  },
  5: {
    type: "letter",
    title: "솔직히",
    body: "같이 있으면 시간이 진짜 빨리 가.\n\n그래서 헤어질 때마다 조금 억울해.",
  },
  6: {
    type: "coupon",
    title: "전속 사진 기사",
    description: "마음에 드는 사진 나올 때까지 찍어 드립니다. 각도 연구 중이에요.",
  },
  7: {
    type: "letter",
    title: "이상한 점",
    body: "너랑 있으면 별거 아닌 얘기에도 계속 웃게 돼.\n\n원래 이렇게 잘 웃는 사람 아니었는데.",
  },
  8: {
    type: "coupon",
    title: "집 앞까지 데려다주기",
    description: "늦은 날, 추운 날, 아니면 그냥 조금 더 같이 걷고 싶은 날. 언제든 사용 가능.",
  },
  9: {
    type: "letter",
    title: "아직 모르는 것들",
    body: "좋아하는 음식, 싫어하는 날씨, 기분 안 좋을 때 듣는 노래.\n\n아직 모르는 게 많아서 하나씩 알아가는 게 재밌어.",
  },
  10: {
    type: "coupon",
    title: "통화 30분 연장권",
    description: "\"이제 자야지\" 하고 나서 30분 더. 졸려도 먼저 안 끊습니다.",
  },
  11: {
    type: "letter",
    title: "날씨 얘기",
    body: "요즘 많이 추워졌으니까 따뜻하게 입고 다녀.\n\n잔소리 아니고, 그냥 신경 쓰여서 그래.",
  },
  12: {
    type: "coupon",
    title: "디저트는 따로",
    description: "밥 먹고 \"디저트 배는 따로 있어\" 하면 군말 없이 따라갑니다. 계산도 제가.",
  },
  13: {
    type: "letter",
    title: "벌써 절반",
    body: "여기까지 매일 열어 줬다면, 그것만으로도 준비한 보람이 있어.\n\n남은 것도 잘 부탁해.",
  },
  14: {
    type: "coupon",
    title: "영화 고르기",
    description: "보고 싶은 영화 하나. 무서운 걸 골라도 참고 봅니다. (아마도)",
    validUntil: "2027-02-28",
  },
  15: {
    type: "letter",
    title: "어린 왕자에서",
    body: "“네가 오후 네 시에 온다면, 나는 세 시부터 행복해지기 시작할 거야.”\n— 생텍쥐페리, 『어린 왕자』\n\n요즘 만나기로 한 날마다 이 말이 무슨 뜻인지 알 것 같아.",
  },
  16: {
    type: "coupon",
    title: "기분 전환",
    description: "기분 안 좋은 날 이 쿠폰 보내 줘. 맛있는 거 들고 갈게. 이유는 안 물어볼게.",
  },
  17: {
    type: "letter",
    title: "티는 안 냈지만",
    body: "바쁠 텐데 연락 챙겨 주는 거, 별거 아닌 얘기도 끝까지 들어 주는 거.\n\n다 알고 있고, 고마워.",
  },
  18: {
    type: "coupon",
    title: "겨울 산책",
    description: "따뜻한 음료 하나씩 들고, 목적지 없이 걷기.",
  },
  19: {
    type: "letter",
    title: "작은 바람",
    body: "올겨울에 같이 눈 오는 거 보고 싶어.\n\n첫눈 오면 내가 먼저 연락할게. 물론 너가 먼저 해도 돼.",
  },
  20: {
    type: "coupon",
    title: "노래방 선곡권",
    description: "부르라는 노래 뭐든 부릅니다. 음정은 보장 못 해요.",
  },
  21: {
    type: "letter",
    title: "동지",
    body: "오늘이 일 년 중에 밤이 제일 긴 날이래.\n\n그러니까 오늘은 통화 좀 길게 해도 되는 날.",
  },
  22: {
    type: "coupon",
    title: "소원 하나",
    description: "뭐든 하나 들어줄게. 단, 상식적인 선에서. (협상 가능)",
    validUntil: "2027-12-24",
  },
  23: {
    type: "letter",
    title: "이틀 남았다",
    body: "크리스마스에 먹고 싶은 거 하나만 정해 둬.\n\n나머지는 내가 준비할게.",
  },
  24: {
    type: "coupon",
    title: "크리스마스 데이트",
    description: "오늘이랑 내일 데이트 코스는 내가 다 짤게. 너는 따뜻하게 입고 나오기만 하면 돼.",
    validUntil: "2026-12-25",
  },
  25: {
    type: "letter",
    title: "메리 크리스마스",
    body: "25개 다 열어 줘서 고마워.\n\n같이 보내는 첫 크리스마스라 조금 신경 써 봤어. 앞으로도 잘 부탁해.",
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
