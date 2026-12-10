"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

export interface ReelTile {
  slug: string;
  name: string;
  accent: string;
  deep: string;
  poster: string | null;
  webm: string | null;
  mp4: string | null;
  gif: string | null;
}

/**
 * 2x2 trailer wall. Videos stay unloaded (preload="none", no src) until the reel is on screen,
 * and never play when the visitor prefers reduced motion: posters are shown instead.
 */
export default function Reel({ tiles }: { tiles: ReelTile[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true); // assume reduced until we know, so nothing autoplays early

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="reel" ref={ref}>
      {tiles.map((t, i) => (
        <a
          key={t.slug}
          href={`/games/${t.slug}/`}
          className="reel__tile"
          style={{ "--accent": t.accent, "--deep": t.deep } as CSSProperties}
          aria-label={`${t.name}: open the game page`}
        >
          <Tile tile={t} play={visible && !reduced} eager={i < 2} />
          <span className="reel__label">{t.name}</span>
        </a>
      ))}
    </div>
  );
}

function Tile({ tile, play, eager }: { tile: ReelTile; play: boolean; eager: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasVideo = !!(tile.webm || tile.mp4);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (play) {
      if (!v.src && !v.currentSrc) v.load();
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [play]);

  if (hasVideo && play) {
    return (
      <video ref={videoRef} muted loop playsInline autoPlay preload="none" poster={tile.poster ?? undefined} aria-hidden="true">
        {tile.webm && <source src={tile.webm} type="video/webm" />}
        {tile.mp4 && <source src={tile.mp4} type="video/mp4" />}
      </video>
    );
  }
  if (!hasVideo && tile.gif && play) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={tile.gif} alt="" width={1280} height={720} decoding="async" />;
  }
  if (tile.poster) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={tile.poster} alt="" width={1280} height={720} loading={eager ? "eager" : "lazy"} decoding="async" />;
  }
  return (
    <span className="art__fallback" aria-hidden="true">
      <span>{tile.name}</span>
    </span>
  );
}
