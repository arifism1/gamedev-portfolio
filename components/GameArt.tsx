import type { GameContent } from "@/content/games";
import type { GameMedia } from "@/lib/types";

/** 16:9 key art: the synced poster, or a drawn fallback in the game's palette. */
export default function GameArt({
  game,
  media,
  eager = false,
  className = "",
}: {
  game: GameContent;
  media: GameMedia;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div className={`art ${className}`}>
      {media.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.poster}
          alt={`${game.name} screenshot`}
          width={1280}
          height={720}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "auto"}
        />
      ) : (
        <div className="art__fallback" aria-hidden="true">
          <span>{game.name}</span>
        </div>
      )}
    </div>
  );
}
