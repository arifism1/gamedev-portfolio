"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  slug: string;
  title: string;
  note: string;
  available: boolean;
  children?: React.ReactNode; // the blueprint motif drawn on the poster
}

export default function PlayEmbed({ slug, title, note, available, children }: Props) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // Vercel serves exported .html files without the extension, so link the folder URL.
  const src = `/play/${slug}/`;

  // Keyboard-driven games need focus inside the iframe as soon as it appears.
  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  const focusGame = () => {
    const f = frameRef.current;
    if (!f) return;
    f.focus();
    try {
      f.contentWindow?.focus();
    } catch {
      /* cross-origin: the element focus above is enough */
    }
  };

  if (playing) {
    return (
      <div className="play play--live">
        <iframe
          ref={frameRef}
          src={src}
          onLoad={focusGame}
          title={`${title}: playable build`}
          allow="fullscreen; xr-spatial-tracking; gamepad; autoplay"
          allowFullScreen
        />
        <div className="play__bar">
          <span className="play__status">Running {slug}</span>
          <a href={src} target="_blank" rel="noopener">
            Open full screen
          </a>
          <button type="button" onClick={() => setPlaying(false)}>
            Stop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="play play--poster">
      <div className="play__motif" aria-hidden="true">
        {children}
      </div>
      <div className="play__cta">
        {available ? (
          <>
            <button type="button" className="play__button" onClick={() => setPlaying(true)}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
              </svg>
              Play in this page
            </button>
            <p className="play__note">{note}</p>
            <a className="play__full" href={src} target="_blank" rel="noopener">
              Open full screen
            </a>
          </>
        ) : (
          <>
            <p className="play__pending">Playable build not published yet</p>
            <p className="play__note">It goes live together with the benchmark results.</p>
          </>
        )}
      </div>
    </div>
  );
}
