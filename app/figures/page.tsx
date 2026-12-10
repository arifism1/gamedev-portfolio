import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { gameBySlug } from "@/content/games";
import { STUDIES } from "@/content/studies";
import { loadGame } from "@/lib/data";

export const metadata: Metadata = {
  title: "Every figure",
  description: "Every benchmark figure from the four studies, generated from committed result files.",
  alternates: { canonical: "/figures/" },
};

export default function FiguresPage() {
  const studies = STUDIES.map((s) => ({ s, game: gameBySlug(s.slug)!, data: loadGame(s.slug) }));
  const total = studies.reduce((n, x) => n + x.data.charts.length, 0);

  return (
    <div className="wrap figpage">
      <header className="figpage__head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Overview</Link>
        </nav>
        <h1>Every figure</h1>
        <p className="lead">
          All {total} figures, drawn by each repository&rsquo;s <code>tools/summarize.mjs</code> from its raw result
          files. Open a study for the decisions and tables behind them.
        </p>
        <ul className="figpage__toc">
          {studies.map(({ s, game, data }) => (
            <li key={s.slug} style={{ "--study": game.palette.accent } as CSSProperties}>
              <a href={`#${s.slug}`}>{s.title}</a> <span>{data.charts.length}</span>
            </li>
          ))}
        </ul>
      </header>

      {studies.map(({ s, game, data }) => (
        <section
          key={s.slug}
          id={s.slug}
          className="figpage__study"
          style={{ "--study": game.palette.accent } as CSSProperties}
          aria-labelledby={`fh-${s.slug}`}
        >
          <h2 id={`fh-${s.slug}`}>
            <Link href={`/studies/${s.slug}/`}>{s.title}</Link>
          </h2>
          <div className="figs figs--wide">
            {data.charts.map((c, k) => (
              <figure key={c.file} className="fig">
                <a className="fig__img" href={`/studies/${s.slug}/#fig-${k + 1}`} aria-label={`${c.title}, figure ${k + 1} of ${s.short}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.src} alt={c.title} loading="lazy" decoding="async" />
                </a>
                <figcaption>
                  <span className="fig__n">Figure {k + 1}</span>
                  {c.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
