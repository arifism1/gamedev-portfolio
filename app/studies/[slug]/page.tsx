import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { gameBySlug } from "@/content/games";
import { STUDIES, studyBySlug } from "@/content/studies";
import { fmt, loadGame } from "@/lib/data";
import { Decisions, Figure, Table } from "@/components/Evidence";
import Measured from "@/components/Measured";
import Platforms from "@/components/Platforms";
import PlayEmbed from "@/components/PlayEmbed";
import RunCard from "@/components/RunCard";
import SystemMap from "@/components/SystemMap";
import Terminal from "@/components/Terminal";

export const dynamicParams = false;

export function generateStaticParams() {
  return STUDIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = studyBySlug(slug);
  const game = gameBySlug(slug);
  if (!study || !game) return {};
  const { media } = loadGame(slug);
  const image = media.poster && !media.posterIsTemp ? media.poster : undefined;
  const description = `${study.question} Measured on seeded runs and shipped in ${game.name}.`;
  return {
    title: study.title,
    description,
    alternates: { canonical: `/studies/${slug}/` },
    openGraph: {
      type: "article",
      title: study.title,
      description,
      url: `/studies/${slug}/`,
      images: image ? [{ url: image, width: 1280, height: 720, alt: `${game.name}, the game this study shipped in` }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title: study.title, description, images: image ? [image] : undefined },
  };
}

const SECTIONS = [
  ["problem", "Problem"],
  ["options", "Options measured"],
  ["system", "System"],
  ["decisions", "Decisions"],
  ["figures", "Figures"],
  ["tables", "Tables"],
  ["verification", "Verification"],
  ["reproduce", "Reproduce"],
  ["shipped", "Shipped game"],
] as const;

export default async function StudyPage({ params }: PageProps<"/studies/[slug]">) {
  const { slug } = await params;
  const study = studyBySlug(slug);
  const game = gameBySlug(slug);
  if (!study || !game) notFound();
  const data = loadGame(slug);
  const s = data.summary;
  const i = STUDIES.findIndex((x) => x.slug === slug);
  const prev = STUDIES[(i + STUDIES.length - 1) % STUDIES.length];
  const next = STUDIES[(i + 1) % STUDIES.length];
  const style = { "--study": game.palette.accent, "--accent": game.palette.accent, "--deep": game.palette.deep, "--ink-game": game.palette.ink } as CSSProperties;

  return (
    <article className="study" style={style}>
      <header className="study__head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/#studies">Studies</Link>
          </nav>
          <div className="study__headgrid">
            <div>
              <h1>{study.title}</h1>
              <p className="study__q">{study.question}</p>
              <ul className="stack" aria-label="Stack">
                {study.stack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="study__links">
                <a className="btn" href={data.repo}>
                  Source on GitHub
                </a>
                <a className="btn btn--quiet" href={`${data.repo}#readme`}>
                  README
                </a>
                <a className="btn btn--quiet" href="#play">
                  Play {game.name}
                </a>
              </p>
            </div>
            <RunCard slug={slug} data={data} />
          </div>

          {s && s.headline.length > 0 && (
            <dl className="kpis">
              {s.headline.map((h, k) => (
                <div key={k}>
                  <dt>{h.label}</dt>
                  <dd className="kpis__value">{fmt(h.value)}</dd>
                  {h.detail ? (
                    <dd className="kpis__detail">
                      <Measured text={h.detail} />
                    </dd>
                  ) : null}
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      <div className="wrap study__body">
        <nav className="rail" aria-label="On this page">
          <p className="rail__title">{study.short}</p>
          <ul>
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="study__main">
          <section id="problem" aria-labelledby="h-problem">
            <h2 id="h-problem">Problem</h2>
            {study.problem.map((p, k) => (
              <p key={k} className="prose">
                {p}
              </p>
            ))}
            <h3>Requirements</h3>
            <ul className="reqs">
              {study.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>

          <section id="options" aria-labelledby="h-options">
            <h2 id="h-options">Options measured</h2>
            <div className="opts">
              {study.optionGroups.map((g) => (
                <div key={g.axis} className="opts__group">
                  <h3>{g.axis}</h3>
                  <ul>
                    {g.options.map((o) => (
                      <li key={o.name} className={o.shipped ? "is-shipped" : undefined}>
                        {o.shipped ? <p className="opts__tag">Shipped</p> : null}
                        <p className="opts__name">
                          {o.id ? <code>{o.id}</code> : null}
                          {o.name}
                        </p>
                        <p className="opts__how">{o.how}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section id="system" aria-labelledby="h-system">
            <h2 id="h-system">System</h2>
            <SystemMap map={study.system} gameName={game.name} />
          </section>

          {s && (
            <>
              <section id="decisions" aria-labelledby="h-decisions">
                <h2 id="h-decisions">Decisions</h2>
                <p className="lead">
                  Each decision names its rule, the options&rsquo; measurements and whether the held-out seeds agree.
                  The text is <code>summary.json</code> as written by <code>{study.system.results.name}</code>.
                </p>
                <Decisions decisions={s.decisions} />
              </section>

              <section id="figures" aria-labelledby="h-figures">
                <h2 id="h-figures">Figures</h2>
                <div className="figs">
                  {data.charts.map((c, k) => (
                    <Figure key={c.file} chart={c} n={k + 1} />
                  ))}
                </div>
              </section>

              <section id="tables" aria-labelledby="h-tables">
                <h2 id="h-tables">Tables</h2>
                {s.tables.map((t, k) => (
                  <Table key={k} table={t} n={k + 1} />
                ))}
              </section>
            </>
          )}

          <section id="verification" aria-labelledby="h-verification">
            <h2 id="h-verification">Verification</h2>
            <p className="lead">
              Tests that pin the behaviour the benchmarks depend on, quoted from <code>{study.verification.file}</code>. CI
              runs them on every push.
            </p>
            <ul className="tests">
              {study.verification.tests.map((t) => (
                <li key={t}>
                  <code>{t}</code>
                </li>
              ))}
            </ul>
            <a className="cibadge" href={`${data.repo}/actions/workflows/ci.yml`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${data.repo}/actions/workflows/ci.yml/badge.svg`} alt="CI status" height={20} loading="lazy" />
            </a>
          </section>

          <section id="reproduce" aria-labelledby="h-reproduce">
            <h2 id="h-reproduce">Reproduce</h2>
            <p className="lead">
              From the README. Seeded runs give the same counts and outcomes on any machine; only the millisecond
              timings depend on the hardware.
            </p>
            <Terminal text={study.reproduce} label={`Commands to reproduce ${study.short}`} />
          </section>

          <section id="shipped" aria-labelledby="h-shipped" className="shipped">
            <h2 id="h-shipped">Shipped in {game.name}</h2>
            <div className="shipped__meta">
              <span>{game.genre}</span>
              <Platforms platforms={game.platforms} />
            </div>
            {game.about.map((p, k) => (
              <p key={k} className="prose">
                {p}
              </p>
            ))}
            <PlayEmbed slug={slug} name={game.name} note={game.playNote} available={data.hasPlay} poster={data.media.poster} />
            <div className="shipped__more">
              <details>
                <summary>Controls</summary>
                {game.controls.map((g) => (
                  <div key={g.device} className="controls">
                    <h3>{g.device}</h3>
                    <dl>
                      {g.bindings.map((b) => (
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
              </details>
              <details>
                <summary>Credits and licences</summary>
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
              </details>
            </div>
          </section>
        </div>
      </div>

      <nav className="wrap pager" aria-label="Other studies">
        <Link href={`/studies/${prev.slug}/`} rel="prev">
          <span>Previous study</span>
          {prev.title}
        </Link>
        <Link href={`/studies/${next.slug}/`} rel="next">
          <span>Next study</span>
          {next.title}
        </Link>
      </nav>
    </article>
  );
}
