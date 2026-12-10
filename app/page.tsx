import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES, SITE } from "@/content/games";
import { loadGame } from "@/lib/data";
import GameArt from "@/components/GameArt";
import Platforms from "@/components/Platforms";
import Reel from "@/components/Reel";

const paletteVars = (p: (typeof GAMES)[number]["palette"]) =>
  ({ "--accent": p.accent, "--accent2": p.accent2, "--deep": p.deep, "--ink-game": p.ink }) as CSSProperties;

export default function Home() {
  const games = GAMES.map((g) => ({ g, data: loadGame(g.slug) }));

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <Reel
          tiles={games.map(({ g, data }) => ({
            slug: g.slug,
            name: g.name,
            accent: g.palette.accent,
            deep: g.palette.deep,
            poster: data.media.poster,
            webm: data.media.trailerWebm,
            mp4: data.media.trailerMp4,
            gif: data.media.trailerGif,
          }))}
        />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__copy wrap">
          <h1 id="hero-title">{SITE.heroTitle}</h1>
          <p className="hero__lede">{SITE.heroLede}</p>
          <a className="btn btn--light" href="#games">
            See the games
          </a>
        </div>
      </section>

      <section className="games wrap" id="games" aria-labelledby="games-title">
        <h2 id="games-title" className="section-title">
          Games
        </h2>
        <div className="games__grid">
          {games.map(({ g, data }, i) => {
            return (
              <article key={g.slug} className="card" style={paletteVars(g.palette)} aria-labelledby={`card-${g.slug}`}>
                <Link href={`/games/${g.slug}/`} className="card__art" tabIndex={-1} aria-hidden="true">
                  <GameArt game={g} media={data.media} eager={i < 2} />
                </Link>
                <div className="card__body">
                  <h3 id={`card-${g.slug}`} className="card__name">
                    <Link href={`/games/${g.slug}/`}>{g.name}</Link>
                  </h3>
                  <p className="card__pitch">{g.pitch}</p>
                  <ul className="chips" aria-label="Genre and engine">
                    <li>{g.genre}</li>
                    <li>{g.engine}</li>
                  </ul>
                  <Platforms platforms={g.platforms} />
                  <div className="card__actions">
                    <Link className="btn btn--play" href={`/games/${g.slug}/#play`}>
                      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                        <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                      </svg>
                      Play now
                    </Link>
                    <Link className="btn btn--ghost" href={`/games/${g.slug}/#under-the-hood`}>
                      Under the hood
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="method" aria-labelledby="method-title">
        <div className="wrap method__inner">
          <h2 id="method-title">How I work</h2>
          <dl>
            {SITE.method.map((m) => (
              <div key={m.title}>
                <dt>{m.title}</dt>
                <dd>{m.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
