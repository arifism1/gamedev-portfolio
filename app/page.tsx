import type { CSSProperties } from "react";
import { fmt, fmtDate, loadProjects, numericColumns, seedGroups } from "@/lib/data";
import type { LoadedProject } from "@/lib/types";
import PlayEmbed from "@/components/PlayEmbed";
import Motif from "@/components/Motif";

const MAX_STATS = 4;
const MAX_DECISIONS = 3;

const METHOD = [
  {
    title: "Seeded benchmarks",
    text: "Every run takes a seed, so any number on this page can be reproduced exactly from the repository.",
  },
  {
    title: "95% bootstrap CIs",
    text: "Results are a mean with a bootstrap confidence interval across seeds, never one lucky run.",
  },
  {
    title: "Held-out seeds",
    text: "Options are tuned on one set of seeds and confirmed on seeds that tuning never touched.",
  },
  {
    title: "Decisions earned by measurement",
    text: "A design choice ships when the numbers back it, and the evidence is written down next to it.",
  },
];

export default function Home() {
  const projects = loadProjects();

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar__inner">
          <a className="topbar__mark" href="#top">
            gamedev-portfolio
          </a>
          <nav aria-label="Projects">
            <ul>
              {projects.map(({ meta }) => (
                <li key={meta.slug} style={{ "--accent": meta.accent } as CSSProperties}>
                  <a href={`#${meta.slug}`}>{meta.slug}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap" aria-labelledby="hero-title">
          <h1 id="hero-title">Game systems where every decision is measured.</h1>
          <div className="hero__body">
            <p className="hero__lede">
              I&rsquo;m a game developer with a Unity AR/VR background, now studying for an M.Tech. I build
              gameplay systems as seeded simulations, benchmark the options against each other, and keep the
              one the numbers back.
            </p>
            <p className="hero__aside">
              Every figure below is rendered from the projects&rsquo; own benchmark output. Playable builds
              load in this page when you press play.
            </p>
          </div>

          <table className="index">
            <caption>What each project settles</caption>
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Question</th>
                <th scope="col">Headline result</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(({ meta, summary }) => {
                const first = summary?.headline[0];
                return (
                  <tr key={meta.slug} style={{ "--accent": meta.accent } as CSSProperties}>
                    <th scope="row">
                      <a href={`#${meta.slug}`}>{meta.slug}</a>
                    </th>
                    <td>{meta.question}</td>
                    <td className="index__result">
                      {first ? (
                        <>
                          <span className="num">{fmt(first.value)}</span>
                          <span className="index__label">{first.label}</span>
                        </>
                      ) : (
                        <span className="index__pending">Benchmarks running</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="method" aria-labelledby="method-title">
          <div className="wrap method__inner">
            <h2 id="method-title">How I work</h2>
            <dl>
              {METHOD.map((m) => (
                <div key={m.title}>
                  <dt>{m.title}</dt>
                  <dd>{m.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {projects.map((p) => (
          <ProjectSection key={p.meta.slug} project={p} />
        ))}
      </main>

      <footer className="footer">
        <div className="wrap footer__inner">
          <p>Built with Claude Code assistance.</p>
          <p className="footer__muted">
            Numbers on this page are read from each repository&rsquo;s <code>results/summary.json</code> at
            build time.
          </p>
          <ul>
            {projects.map(({ meta, repo }) => (
              <li key={meta.slug}>
                <a href={repo}>github.com/{repo.split("github.com/")[1]}</a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </>
  );
}

function ProjectSection({ project }: { project: LoadedProject }) {
  const { meta, summary, hasPlay, chart, repo } = project;
  const table = summary?.tables[0];
  const numeric = table ? numericColumns(table) : [];
  const decisions = summary?.decisions.slice(0, MAX_DECISIONS) ?? [];
  const stats = summary?.headline.slice(0, MAX_STATS) ?? [];
  const seeds = summary ? seedGroups(summary.seeds) : [];

  return (
    <section
      id={meta.slug}
      className="project"
      aria-labelledby={`${meta.slug}-title`}
      style={{ "--accent": meta.accent } as CSSProperties}
    >
      <div className="wrap">
        <header className="project__head">
          <div>
            <p className="project__slug">{meta.slug}</p>
            <h2 id={`${meta.slug}-title`}>{meta.title}</h2>
            <ul className="tags" aria-label="Tech">
              {meta.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <a className="repo" href={repo}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
              />
            </svg>
            Source on GitHub
          </a>
        </header>

        <div className="project__intro">
          <p className="project__summary">{meta.summary}</p>
          {summary ? (
            stats.length > 0 && (
              <dl className="stats">
                {stats.map((s, i) => (
                  <div key={i}>
                    <dt>{s.label}</dt>
                    <dd className={`stats__value num${fmt(s.value).length > 18 ? " stats__value--long" : ""}`}>{fmt(s.value)}</dd>
                    {s.detail ? <dd className="stats__detail">{s.detail}</dd> : null}
                  </div>
                ))}
              </dl>
            )
          ) : (
            <div className="pending" role="status">
              <h3>Benchmarks running</h3>
              <p>
                Seeded runs for this project are in the queue. Headline numbers, the hardest decisions, a
                results table and a chart appear here as soon as they finish.
              </p>
              <div className="pending__bar" aria-hidden="true" />
            </div>
          )}
        </div>

        <PlayEmbed slug={meta.slug} title={meta.title} note={meta.playNote} available={hasPlay}>
          <Motif kind={meta.motif} accent={meta.accent} />
        </PlayEmbed>

        {summary && (decisions.length > 0 || chart) && (
          <div className={`evidence${chart && decisions.length ? "" : " evidence--single"}`}>
            {decisions.length > 0 && (
              <div className="decisions">
                <h3>Hardest decisions</h3>
                <ul>
                  {decisions.map((d, i) => (
                    <li key={i}>
                      <h4>{d.title}</h4>
                      <p className="decisions__choice">
                        <span>Chose</span> {d.choice}
                      </p>
                      <p className="decisions__evidence">{d.evidence}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {chart && (
              <figure className="chart">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={chart.src} alt={chart.title} loading="lazy" decoding="async" />
                <figcaption>{chart.title}</figcaption>
              </figure>
            )}
          </div>
        )}

        {table && (
          <div className="results">
            <p className="results__title" aria-hidden="true">
              {table.title}
            </p>
            <div className="results__scroll" tabIndex={0} role="region" aria-label={table.title}>
              <table>
                <caption className="sr-only">{table.title}</caption>
                <thead>
                  <tr>
                    {table.columns.map((c, ci) => (
                      <th key={ci} scope="col" className={numeric[ci] ? "is-num" : undefined}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, ri) => (
                    <tr key={ri}>
                      {table.columns.map((_, ci) =>
                        ci === 0 ? (
                          <th key={ci} scope="row">
                            {fmt(row[ci])}
                          </th>
                        ) : (
                          <td key={ci} className={numeric[ci] ? "is-num num" : undefined}>
                            {fmt(row[ci])}
                          </td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {summary && (summary.generatedAt || seeds.length > 0) && (
          <dl className="provenance">
            {summary.generatedAt && (
              <div>
                <dt>Generated</dt>
                <dd>{fmtDate(summary.generatedAt)}</dd>
              </div>
            )}
            {seeds.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.values}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
