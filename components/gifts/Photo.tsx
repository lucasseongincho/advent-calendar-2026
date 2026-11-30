import Image from "next/image";
import type { PhotoGift } from "@/lib/gifts";

export default function Photo({ gift }: { gift: PhotoGift }) {
  return (
    <figure className="rounded-md bg-white p-3 pb-4 shadow-md shadow-ink/20 rotate-[-0.6deg]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-dark">
        <Image
          src={gift.imageUrl}
          alt={gift.title}
          fill
          sizes="(max-width: 640px) 90vw, 480px"
          className="object-cover"
        />
      </div>
      <figcaption className="mt-3 whitespace-pre-line text-center font-serif text-sm leading-relaxed text-ink/80">{gift.caption}</figcaption>
    </figure>
  );
}
