import Link from "next/link";
import type { CSSProperties } from "react";
import { studyBySlug } from "@/content/studies";
import { gameBySlug } from "@/content/games";
import { axisFor, type SpecRow } from "@/lib/spec";

const pct = (v: number, max: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;

/** Where a label sits relative to its marker, so labels near either end stay inside the track. */
const anchor = (v: number, max: number) => {
  const f = v / max;
  return f < 0.12 ? "start" : f > 0.82 ? "end" : "mid";
};

function Track({ row }: { row: Extract<SpecRow, { kind: "track" }> }) {
  const values = [row.shipped.value.hi, row.rejected?.value.hi ?? 0, row.limit?.value ?? 0, row.band?.hi ?? 0];
  const { max, ticks } = axisFor(values, row.unit);
  const u = row.unit === "%" ? "" : ` ${row.unit}`;
  const s = row.shipped.value;
  const x = row.shipped.extra?.value;
  const r = row.rejected?.value;

  return (
    <div className="track" role="img" aria-label={trackLabel(row)}>
      <div className="track__plot" aria-hidden="true">
        {row.band && (
          <div className="track__band" style={{ left: pct(row.band.lo, max), width: pct(row.band.hi - row.band.lo, max) }}>
            <span>{row.band.label}</span>
          </div>
        )}
        {row.limit && (
          <div className="track__limit" style={{ left: pct(row.limit.value, max) }}>
            <span>{row.limit.label}</span>
          </div>
        )}
        <div className="track__rail" />

        {r && <i className="ci ci--rejected" style={{ left: pct(r.lo, max), width: pct(r.hi - r.lo, max) }} />}
        {x && <i className="ci ci--extra" style={{ left: pct(x.lo, max), width: pct(x.hi - x.lo, max) }} />}
        <i className="ci ci--shipped" style={{ left: pct(s.lo, max), width: pct(s.hi - s.lo, max) }} />
        {r && (
          <div className={`mark mark--rejected mark--${anchor(r.mean, max)}`} style={{ left: pct(r.mean, max) }}>
            <i className="mark__dot" />
            <span className="mark__label mark__label--above">
              <b>{row.rejected!.name}</b> {r.text}
              {u}
            </span>
          </div>
        )}
        {x && (
          <div className={`mark mark--extra mark--${anchor(x.mean, max)}`} style={{ left: pct(x.mean, max) }}>
            <i className="mark__dot" />
            <span className="mark__label mark__label--above">
              <b>{row.shipped.extra!.name}</b> {x.text}
              {u}
            </span>
          </div>
        )}
        <div className={`mark mark--shipped mark--${anchor(s.mean, max)}`} style={{ left: pct(s.mean, max) }}>
          <i className="mark__dot" />
          <span className="mark__label mark__label--below">
            <b>{row.shipped.name}</b> {s.text}
            {u}
          </span>
        </div>
      </div>
      <div className="track__axis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ left: pct(t, max) }}>
            {t}
            {t === ticks[ticks.length - 1] ? (row.unit === "%" ? "%" : ` ${row.unit}`) : ""}
          </span>
        ))}
      </div>
      <ul className="track__legend" aria-hidden="true">
        <li className="is-shipped">
          <b>{row.shipped.name}</b> {s.text}
          {u}
        </li>
        {x && (
          <li className="is-extra">
            <b>{row.shipped.extra!.name}</b> {x.text}
            {u}
          </li>
        )}
        {r && (
          <li className="is-rejected">
            <b>{row.rejected!.name}</b> {r.text}
            {u}
          </li>
        )}
        {row.limit && <li className="is-limit">{row.limit.label}</li>}
        {row.band && <li className="is-limit">{row.band.label}</li>}
      </ul>
    </div>
  );
}

function trackLabel(row: Extract<SpecRow, { kind: "track" }>) {
  const u = row.unit === "%" ? "" : ` ${row.unit}`;
  const parts = [`${row.shipped.name}: ${row.shipped.value.text}${u}`];
  if (row.shipped.extra) parts.push(`${row.shipped.extra.name}: ${row.shipped.extra.value.text}${u}`);
  if (row.rejected) parts.push(`${row.rejected.name}: ${row.rejected.value.text}${u}`);
  if (row.limit) parts.push(`limit ${row.limit.label}`);
  if (row.band) parts.push(`target ${row.band.label}`);
  return parts.join("; ");
}

function Pips({ row }: { row: Extract<SpecRow, { kind: "pips" }> }) {
  const lines = [
    { ...row.shipped, cls: "pips--shipped" },
    { ...row.rejected, cls: "pips--rejected" },
  ];
  return (
    <div className="pips">
      {lines.map((l) => (
        <div key={l.name} className={`pips__line ${l.cls}`}>
          <span className="pips__name">{l.name}</span>
          <span className="pips__cells" role="img" aria-label={`${l.name}: ${l.text} replays match`}>
            {Array.from({ length: row.total }, (_, i) => (
              <i key={i} className={i < l.matched ? "is-on" : undefined} />
            ))}
          </span>
          <span className="pips__count val">{l.text}</span>
        </div>
      ))}
    </div>
  );
}

/** Home-page requirement sheet: one row per study, drawn from values parsed out of summary.json. */
export default function SpecSheet({ rows }: { rows: SpecRow[] }) {
  return (
    <div className="spec">
      {rows.map((row, i) => {
        const study = studyBySlug(row.slug);
        const game = gameBySlug(row.slug);
        return (
          <div key={row.slug} className="spec__row" style={{ "--study": game?.palette.accent, "--i": i } as CSSProperties}>
            <div className="spec__req">
              <Link className="spec__study" href={`/studies/${row.slug}/`}>
                {study?.short ?? row.slug}
              </Link>
              <p>{row.requirement}</p>
            </div>
            <div className="spec__plot">{row.kind === "track" ? <Track row={row} /> : <Pips row={row} />}</div>
            <div className={`spec__verdict${row.verdict.pass ? " is-pass" : " is-fail"}`}>
              <span className="spec__status">
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  {row.verdict.pass ? (
                    <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  ) : (
                    <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2" />
                  )}
                </svg>
                {row.verdict.pass ? "Meets requirement" : "Misses requirement"}
              </span>
              <span className="spec__why">{row.verdict.text}</span>
              <span className="spec__src">
                <code>summary.json</code> {row.source}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
