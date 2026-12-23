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
//   quiz   → { title, question, choices, answer, note? }
//                                                   객관식 퀴즈. answer는 정답 보기의 순서
//                                                   (0부터 시작). 한 번 고르면 답이 저장되고,
//                                                   그 뒤에 정답과 note가 보여요.
//
// Any gift may also include an optional `link: { url, label }` button
// (http/https URLs only).
//
// Once a door is opened, its tile shows the gift itself: a coupon shows its
// title on a red ticket, a photo fills the tile, a letter shows letter paper.
// To make a photo day, use type "photo" and put the file in public/gifts/.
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

export type QuizGift = GiftBase & { type: "quiz"; question: string; choices: string[]; answer: number; note?: string };

export type Gift = LetterGift | PhotoGift | MusicGift | CouponGift | QuizGift;
export type GiftType = Gift["type"];

export const GIFTS: Record<number, Gift> = {
  1: {
    type: "letter",
    title: "첫 번째 문",
    body: "25일 동안 매일 작은 거 하나씩 준비해 봤어.\n\n대단한 건 아니니까 기대는 조금만 하고, 크리스마스까지 잼컨 하나씩 까보자!",
  },
  2: {
    type: "coupon",
    title: "카페 한 잔",
    description: "가 보고 싶었던 카페 아무 데나. 음료는 내가 살게. 케이크 추가도 허용.",
    validUntil: "2027-01-31",
  },
  3: {
    type: "quiz",
    title: "카스 퀴즈 ①",
    question: "카스가 선희 만나기 전에 제일 오래 고민하는 것은?",
    choices: ["데이트 장소", "옷", "메뉴", "머리 스타일"],
    answer: 1,
    note: "선희 만나는 날엔 몇 안되는 옷이라도 거울 앞에서 한참 고민해. 티 나?",
  },
  4: {
    type: "music",
    title: "너의 기사 - 데이먼스 이어",
    youtubeUrl: "https://youtu.be/uEcz_1NbEbU",
    note: "준석이가 추천해 준 노래인데 듣자마자 띵곡이다 싶어서 선희한테도 들려주고 싶었어. 또 나만 모르고 다 아는 노래인거 아니겠지?",
  },
  5: {
    type: "photo",
    title: "선희와 Cloister",
    imageUrl: "/gifts/cloister.jpg",
    caption: "이쁜풍경이랑 이쁜선희 같이 봐서 좋았던날",
  },
  6: {
    type: "coupon",
    title: "전속 사진 기사",
    description: "마음에 드는 사진 나올 때까지 찍어 드립니다. 각도 연구 중이에요.",
  },
  7: {
    type: "letter",
    title: "물리법칙이 모순되는 순간",
    body: "선희랑 같이 있으면 시간이 진짜 빨리 가.\n\n분명히 1-2시간만 있었던거 같은데 어느새 헤어질 시간되고 ㅠㅠ.",
  },
  8: {
    type: "photo",
    title: "Tomi Jazz",
    imageUrl: "/gifts/tomi jazz.jpg",
    caption: "뚝딱거려서 빼빼로 하나 주는것도 힘들어 하던 날",
  },
  9: {
    type: "letter",
    title: "아직 모르는 것들",
    body: "좋아하는 동물, 싫어하는 날씨, 기분 안 좋을 때 듣는 노래.\n\n아직 너에 대해 모르는 게 많아서 하나씩 알아가는게 재밌어. \n\n앞으로 많이 알아가자!",
  },
  10: {
    type: "coupon",
    title: "통화 30분 연장권",
    description: "\"이제 자야지\" 하고 나서 30분 더. 졸려도 먼저 안 끊습니다.",
  },
  11: {
    type: "quiz",
    title: "카스 퀴즈 ②",
    question: "카스가 선희랑 꼭 같이 가 보고 싶은 여행지는?",
    choices: ["하와이", "파리", "아이슬란드", "일본"],
    answer: 3,
    note: "같이 일본 가서 맛있는 거 잔뜩 먹고 예쁜 사진도 많이 찍자!",
  },
  12: {
    type: "coupon",
    title: "모드변경",
    description: "맘 내킬때 \"카스 모드변경해줘\" 하면 군말 없이 에겐에서 테토로 바뀔게(잘 될지는 모르겠음).",
  },
  13: {
    type: "letter",
    title: "벌써 절반",
    body: "여기까지 매일 열었다면 벌써 절반이나 온거야 ㅎㅎ.\n\n내일 뉴욕 돌아가니까 저녁에 보자!",
  },
  14: {
    type: "letter",
    title: "FINALLY",
    body: "약 한달만에 선희 실물영접하는날.\n\n뉴욕 돌아가서 보면 뽀뽀 개해준다는 약속 나 안까먹었어. 기대 많이 하고 있으니까 밀당없이 부탁해",
  },
  15: {
    type: "letter",
    title: "작은 바램",
    body: "올겨울에 같이 눈 오는 거 보고 싶어.\n\n첫눈(둘이같이 보는) 오면 내가 먼저 연락할게.",
  },
  16: {
    type: "coupon",
    title: "기분 전환",
    description: "기분 안 좋은 날 이 쿠폰 보내 줘. 맛있는 거 들고 갈게. 이유는 안 물어볼게.",
  },
  17: {
    type: "photo",
    title: "Macy's",
    imageUrl: "/gifts/macy's.jpg",
    caption: "하라는 Macy's 구경은 안하고 선희만 구경한 날",
  },
  18: {
    type: "coupon",
    title: "겨울 산책",
    description: "따뜻한 음료 하나씩 들고, 목적지 없이 걷기.",
  },
  19: {
    type: "letter",
    title: "어린 왕자에서",
    body: "“네가 내게 길들여진다면, 내 생활은 햇살이 비친 듯 환해질 거야. 난 다른 모든 발자국 소리와는 구별되는 발자국 소리를 알게 되겠지.”\n— 생텍쥐페리, 『어린 왕자』\n\n요즘 만나기로 한 날마다 이 말이 무슨 뜻인지 알 것 같아. 선희가 내 일상에 들어오면서 세상이 환해지고 너만의 신호가 특별해졌어. 한번도 보지못한 표정과, 들어보지 못한 목소리들이 나를 두근두근하게 해.",
  },
  20: {
    type: "quiz",
    title: "카스 퀴즈 ③",
    question: "카스가 선희랑 꼭 같이 먹어 보고 싶은 음식은?",
    choices: ["오마카세", "간장게장", "마라탕", "랍스터"],
    answer: 1,
    note: "여수 간장게장 나 진짜 기대가 커 선희야. 손가락 총 쏠 수 있는 맛이겠지?!?!",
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
    type: "photo",
    title: "Beacon",
    imageUrl: "/gifts/Beacon.jpg",
    caption: "선희 옆에서 생각이 많아진 카스. \n\n이때 두근두근 했을듯",
  },
  24: {
    type: "letter",
    title: "비 오는 이브",
    body: "원래 오늘 하고 싶었던 데이트 계획이 있었는데, 비가 오는 바람에 저녁 먹는 거 빼고 다 취소돼 버렸어 ㅠㅠ.\n\n그래도 이브에 선희 얼굴 볼 수 있어서 그걸로 너무 좋아. 계획대로 안 돼도 선희랑 같이 있으면 다 괜찮더라.\n\n같이 보내는 첫 기념일이니까, 우리 둘 다 좋은 기억만 남기자. 메리 크리스마스 이브!",
  },
  25: {
    type: "letter",
    title: "메리 크리스마스",
    body: "25개 다 열어 줘서 고마워.\n\n같이 보내는 첫 크리스마스라 조금 신경 써 봤어. 내년, 내후년 크리스마스에도 같이 열자. 너가 내 삶에 들어와서 요즘 너무 행복해",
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
