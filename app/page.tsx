import Link from "next/link";
import type { CSSProperties } from "react";
import { gameBySlug } from "@/content/games";
import { SITE, STUDIES } from "@/content/studies";
import { fmt, loadGame } from "@/lib/data";
import { buildSpec } from "@/lib/spec";
import GameArt from "@/components/GameArt";
import Measured from "@/components/Measured";
import SpecSheet from "@/components/SpecSheet";

const METHOD = [
  {
    title: "Seed everything",
    text: "Every run takes a seed. Options are tuned on one seed set; a second, held-out set is only used to confirm the choice.",
  },
  {
    title: "Keep the rules engine-free",
    text: "Game rules live in a deterministic core with a fixed timestep. The renderer only reads it, and state hashes show a run repeats exactly.",
  },
  {
    title: "Run headless, one heavy job at a time",
    text: "The same core runs in Node or headless Godot behind a machine-wide lock. Raw files record the CPU, runtime and commit; the Node benchmarks also record the load average.",
  },
  {
    title: "Report intervals, not single runs",
    text: "Each metric is a mean over seeds with a 95% percentile bootstrap interval. Where timing matters, deterministic work counters sit next to it.",
  },
  {
    title: "Decide by a stated rule",
    text: "A budget, a knee or a tie rule picks the option, and every shipped choice is checked on the held-out seeds.",
  },
  {
    title: "Publish from the result files",
    text: "`summarize.mjs` writes `summary.json` and the SVG figures. The READMEs quote those files, and this site renders from them at build time.",
  },
];

export default function Home() {
  const studies = STUDIES.map((s) => ({ s, game: gameBySlug(s.slug)!, data: loadGame(s.slug) }));
  const spec = buildSpec((slug) => studies.find((x) => x.s.slug === slug)?.data.summary ?? null);
  const count = (f: (d: (typeof studies)[number]["data"]) => number) => studies.reduce((n, x) => n + f(x.data), 0);
  const decisions = count((d) => d.summary?.decisions.length ?? 0);
  const figures = count((d) => d.charts.length);
  const tables = count((d) => d.summary?.tables.length ?? 0);
  const rawFiles = count((d) => d.runs?.rawFiles ?? 0);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap">
          <div className="hero__top">
            <h1 id="hero-title">Game systems, measured.</h1>
            <div className="hero__side">
              <p className="hero__lede">{SITE.lede}</p>
              <p className="hero__counts">
                {studies.length} studies, {decisions} recorded decisions, {figures} figures and {tables} tables, built
                from {rawFiles} raw result files.
              </p>
              <p className="hero__actions">
                <a className="btn" href="#studies">
                  Read the studies
                </a>
                <Link className="btn btn--quiet" href="/figures/">
                  Browse every figure
                </Link>
              </p>
            </div>
          </div>

          <figure className="sheet" aria-labelledby="sheet-title">
            <div className="sheet__head">
              <h2 id="sheet-title">Requirements against measurements</h2>
              <p>
                One requirement per study. Filled markers are the shipped option, hollow markers the option it replaced;
                bars are 95% bootstrap intervals over seeds.
              </p>
            </div>
            <SpecSheet rows={spec} />
          </figure>
        </div>
      </section>

      <section className="studies wrap" id="studies" aria-labelledby="studies-title">
        <h2 id="studies-title" className="section-title">
          Studies
        </h2>
        <div className="studies__grid">
          {studies.map(({ s, game, data }) => {
            const h = data.summary?.headline[s.leadHeadline];
            return (
              <article
                key={s.slug}
                className="scard"
                style={{ "--study": game.palette.accent } as CSSProperties}
                aria-labelledby={`sc-${s.slug}`}
              >
                <h3 id={`sc-${s.slug}`}>
                  <Link href={`/studies/${s.slug}/`}>{s.title}</Link>
                </h3>
                <p className="scard__q">{s.question}</p>
                {h && (
                  <div className="scard__kpi">
                    <p className="scard__label">{h.label}</p>
                    <p className="scard__value">{fmt(h.value)}</p>
                    {h.detail ? (
                      <p className="scard__detail">
                        <Measured text={h.detail} />
                      </p>
                    ) : null}
                  </div>
                )}
                {data.chart && (
                  <Link href={`/studies/${s.slug}/#figures`} className="scard__fig" tabIndex={-1} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={data.chart.src} alt="" loading="lazy" decoding="async" />
                  </Link>
                )}
                <p className="scard__foot">
                  <Link href={`/studies/${s.slug}/`}>Read the study</Link>
                  <span className="scard__counts">
                    {data.summary?.decisions.length ?? 0} decisions, {data.charts.length} figures
                  </span>
                  <Link href={`/studies/${s.slug}/#play`} className="scard__play">
                    Play {game.name}
                  </Link>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="log" id="decisions" aria-labelledby="log-title">
        <div className="wrap">
          <h2 id="log-title" className="section-title">
            Decision log
          </h2>
          <p className="lead">
            Every decision the four studies made, in the order their summaries record them. Each links to its rule and
            evidence.
          </p>
          <div className="tbl__scroll" tabIndex={0} role="region" aria-label="Decision log">
            <table className="log__table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Question</th>
                  <th scope="col">Chose</th>
                </tr>
              </thead>
              {studies.map(({ s, game, data }) => (
                <tbody key={s.slug} style={{ "--study": game.palette.accent } as CSSProperties}>
                  <tr className="log__group">
                    <th scope="colgroup" colSpan={3}>
                      <Link href={`/studies/${s.slug}/#decisions`}>{s.title}</Link>
                    </th>
                  </tr>
                  {(data.summary?.decisions ?? []).map((d, k) => (
                    <tr key={k}>
                      <td className="log__id">
                        <Link href={`/studies/${s.slug}/#d${k + 1}`}>D{k + 1}</Link>
                      </td>
                      <td>{d.title}</td>
                      <td className="log__choice">{d.choice}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      <section className="method wrap" id="method" aria-labelledby="method-title">
        <h2 id="method-title" className="section-title">
          Method
        </h2>
        <p className="lead">The same pipeline runs in all four repositories.</p>
        <ol className="pipeline">
          {METHOD.map((m, k) => (
            <li key={m.title}>
              <span className="pipeline__n" aria-hidden="true">
                {k + 1}
              </span>
              <h3>{m.title}</h3>
              <p>
                {m.text.split("`").map((part, j) => (j % 2 ? <code key={j}>{part}</code> : part))}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="games wrap" id="games" aria-labelledby="games-title">
        <h2 id="games-title" className="section-title">
          Shipped games
        </h2>
        <p className="lead">Each study&rsquo;s winning option runs in a full game. All four play in the browser.</p>
        <ul className="games__row">
          {studies.map(({ s, game, data }, k) => (
            <li key={s.slug} style={{ "--study": game.palette.accent } as CSSProperties}>
              <Link href={`/studies/${s.slug}/#play`} className="games__art" tabIndex={-1} aria-hidden="true">
                <GameArt game={game} media={data.media} eager={k < 2} />
              </Link>
              <p className="games__name">
                <Link href={`/studies/${s.slug}/#play`}>Play {game.name}</Link>
              </p>
              <p className="games__genre">
                {game.genre}, {game.engine}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
