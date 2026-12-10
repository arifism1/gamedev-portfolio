"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  slug: string;
  name: string;
  note: string;
  available: boolean;
  poster: string | null;
}

/** Click-to-load 16:9 game embed. Nothing from /play/ is fetched until the visitor presses play (or arrives via #play). */
export default function PlayEmbed({ slug, name, note, available, poster }: Props) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // Vercel serves exported .html files without the extension, so link the folder URL.
  const src = `/play/${slug}/`;

  // "Play now" links point at #play: start straight away.
  useEffect(() => {
    if (!available) return;
    const check = () => {
      if (window.location.hash === "#play") setPlaying(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [available]);

  // Keyboard-driven games need focus inside the iframe as soon as it appears.
  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  const focusGame = useCallback(() => {
    const f = frameRef.current;
    if (!f) return;
    f.focus();
    try {
      f.contentWindow?.focus();
    } catch {
      /* the element focus above is enough */
    }
  }, []);

  const fullscreen = () => {
    const f = frameRef.current;
    if (f?.requestFullscreen) f.requestFullscreen().catch(() => window.open(src, "_blank", "noopener"));
    else window.open(src, "_blank", "noopener");
  };

  return (
    <div className={`embed${playing ? " embed--live" : ""}`} id="play">
      <div className="embed__screen">
        {playing ? (
          <iframe
            ref={frameRef}
            src={src}
            title={`${name}: playable build`}
            allow="xr-spatial-tracking; fullscreen; gamepad; autoplay"
            allowFullScreen
            onLoad={focusGame}
          />
        ) : (
          <>
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="embed__poster" src={poster} alt="" width={1280} height={720} decoding="async" fetchPriority="high" />
            )}
            <div className="embed__cta">
              {available ? (
                <>
                  <button type="button" className="embed__play" onClick={() => setPlaying(true)}>
                    <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
                      <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                    </svg>
                    Play {name}
                  </button>
                  <p className="embed__note">{note}</p>
                </>
              ) : (
                <>
                  <p className="embed__pending">The playable build is not published yet</p>
                  <p className="embed__note">It goes live with the next site update.</p>
                </>
              )}
            </div>
          </>
        )}
      </div>
      {available && (
        <div className="embed__bar">
          <span className="embed__status">{playing ? `Running ${name}` : "Loads only when you press play"}</span>
          {playing && (
            <button type="button" onClick={fullscreen}>
              Full screen
            </button>
          )}
          <a href={src} target="_blank" rel="noopener">
            Open in a new tab
          </a>
          {playing && (
            <button type="button" onClick={() => setPlaying(false)}>
              Stop
            </button>
          )}
        </div>
      )}
    </div>
  );
}
