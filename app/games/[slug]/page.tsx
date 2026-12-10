import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { GAMES, gameBySlug } from "@/content/games";
import { loadGame } from "@/lib/data";
import PlayEmbed from "@/components/PlayEmbed";
import Platforms from "@/components/Platforms";
import UnderTheHood from "@/components/UnderTheHood";

export const dynamicParams = false;

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = gameBySlug(slug);
  if (!game) return {};
  const { media } = loadGame(slug);
  // Temporary milestone posters are never deployed, so they are never advertised as share images.
  const image = media.poster && !media.posterIsTemp ? media.poster : undefined;
  const title = `${game.name}: ${game.genre}`;
  return {
    title,
    description: game.pitch,
    alternates: { canonical: `/games/${slug}/` },
    openGraph: {
      type: "website",
      title,
      description: game.pitch,
      url: `/games/${slug}/`,
      images: image ? [{ url: image, width: 1280, height: 720, alt: `${game.name} key art` }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: game.pitch,
      images: image ? [image] : undefined,
    },
  };
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  const data = loadGame(slug);
  const p = game.palette;
  const others = GAMES.filter((g) => g.slug !== slug);

  return (
    <article
      className="game"
      style={{ "--accent": p.accent, "--accent2": p.accent2, "--deep": p.deep, "--ink-game": p.ink } as CSSProperties}
    >
      <div className="game__stage">
        <div className="wrap game__top">
          <header className="game__head">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/#games">All games</Link>
            </nav>
            <h1>{game.name}</h1>
            <p className="game__pitch">{game.pitch}</p>
            <div className="game__meta">
              <ul className="chips" aria-label="Genre and engine">
                <li>{game.genre}</li>
                <li>{game.engine}</li>
              </ul>
              <Platforms platforms={game.platforms} />
            </div>
          </header>
          <PlayEmbed
            slug={slug}
            name={game.name}
            note={game.playNote}
            available={data.hasPlay}
            poster={data.media.poster}
          />
        </div>
      </div>

      <div className="wrap game__details">
        <section className="game__about" aria-labelledby="about-title">
          <h2 id="about-title" className="section-title">
            About the game
          </h2>
          {game.about.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <h3>Features</h3>
          <ul className="features">
            {game.features.map((f) =>
              typeof f === "string" ? (
                <li key={f}>{f}</li>
              ) : (
                <li key={f.title}>
                  <strong>{f.title}.</strong> {f.text}
                </li>
              ),
            )}
          </ul>
          {game.modes && (
            <>
              <h3>{game.modes.title}</h3>
              <dl className="modes">
                {game.modes.items.map((m) => (
                  <div key={m.name}>
                    <dt>{m.name}</dt>
                    <dd>{m.text}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>

        <section className="game__controls" aria-labelledby="controls-title">
          <h2 id="controls-title" className="section-title">
            Controls
          </h2>
          {game.controls.map((group) => (
            <div key={group.device} className="controls">
              <h3>{group.device}</h3>
              <dl>
                {group.bindings.map((b) => (
                  <div key={b.input}>
                    <dt>
                      <kbd>{b.input}</kbd>
                    </dt>
                    <dd>{b.action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}

          <h2 className="section-title credits__title">Credits and licences</h2>
          <ul className="credits">
            {game.credits.map((c) => (
              <li key={c.what + c.source}>
                <span className="credits__what">{c.what}</span>
                <span>
                  {c.url ? <a href={c.url}>{c.source}</a> : c.source}
                  <span className="credits__licence">{c.licence}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section id="under-the-hood" className="hood" aria-labelledby="hood-title">
        <div className="wrap">
          <div className="hood__head">
            <div>
              <h2 id="hood-title">Under the hood</h2>
              <p className="hood__question">{game.question}</p>
              <p className="hood__story">{game.underTheHood}</p>
            </div>
            <div className="hood__links">
              <a className="btn btn--ghost" href={data.repo}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
                  />
                </svg>
                Source on GitHub
              </a>
              <a className="btn btn--ghost" href={`${data.repo}#readme`}>
                Read the README
              </a>
            </div>
          </div>
          <UnderTheHood game={data} />
        </div>
      </section>

      <nav className="wrap more" aria-label="More games">
        <h2 className="section-title">More games</h2>
        <ul>
          {others.map((g) => (
            <li key={g.slug} style={{ "--accent": g.palette.accent } as CSSProperties}>
              <Link href={`/games/${g.slug}/`}>
                <span className="more__name">{g.name}</span>
                <span className="more__pitch">{g.pitch}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
