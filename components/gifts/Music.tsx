import { ExternalLink, Music as MusicIcon } from "lucide-react";
import { parseYouTubeId, toSafeHttpUrl, type MusicGift } from "@/lib/gifts";

export default function Music({ gift }: { gift: MusicGift }) {
  const videoId = parseYouTubeId(gift.youtubeUrl);
  const fallbackUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : toSafeHttpUrl(gift.youtubeUrl);

  return (
    <div>
      {videoId ? (
        <div className="relative aspect-video overflow-hidden rounded-lg bg-ink shadow-md">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
            title={gift.title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        </div>
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-ink/90 text-cream/80">
          <MusicIcon aria-hidden className="size-8 text-gold" />
          <p className="text-sm">영상을 불러올 수 없어요.</p>
        </div>
      )}

      <p className="mt-4 font-serif leading-relaxed text-ink">{gift.note}</p>

      {fallbackUrl && (
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-berry underline underline-offset-4 hover:text-berry-dark"
        >
          YouTube에서 듣기
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      )}
    </div>
  );
}
