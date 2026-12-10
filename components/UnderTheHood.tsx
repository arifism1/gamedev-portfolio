import { fmt, fmtDate, numericColumns, seedGroups } from "@/lib/data";
import type { LoadedGame } from "@/lib/types";

const MAX_STATS = 4;
const MAX_DECISIONS = 3;

/** Engineering deep-dive. Every figure here comes from data/<slug>.json. */
export default function UnderTheHood({ game }: { game: LoadedGame }) {
  const { summary, chart } = game;

  if (!summary) {
    return (
      <div className="pending" role="status">
        <h3>Benchmarks running</h3>
        <p>
          Seeded runs for this game are in the queue. Headline numbers, the hardest decisions, a results table and a
          chart appear here as soon as they finish.
        </p>
        <div className="pending__bar" aria-hidden="true" />
      </div>
    );
  }

  const stats = summary.headline.slice(0, MAX_STATS);
  const decisions = summary.decisions.slice(0, MAX_DECISIONS);
  const table = summary.tables[0];
  const numeric = table ? numericColumns(table) : [];
  const seeds = seedGroups(summary.seeds);

  return (
    <>
      {stats.length > 0 && (
        <dl className="stats">
          {stats.map((s, i) => {
            const value = fmt(s.value);
            return (
              <div key={i}>
                <dt>{s.label}</dt>
                <dd className={`stats__value num${value.length > 18 ? " stats__value--long" : ""}`}>{value}</dd>
                {s.detail ? <dd className="stats__detail">{s.detail}</dd> : null}
              </div>
            );
          })}
        </dl>
      )}

      {(decisions.length > 0 || chart) && (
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

      {(summary.generatedAt || seeds.length > 0) && (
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
    </>
  );
}
