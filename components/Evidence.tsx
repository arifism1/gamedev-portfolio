import { fmt, numericColumns } from "@/lib/data";
import type { Decision, LoadedChart, ResultsTable } from "@/lib/types";
import Measured from "./Measured";

/** A chart from results/, numbered within its study. */
export function Figure({ chart, n, prefix }: { chart: LoadedChart; n: number; prefix?: string }) {
  return (
    <figure className="fig" id={`fig-${n}`}>
      <a className="fig__img" href={chart.src} aria-label={`Open figure ${n} full size`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={chart.src} alt={chart.title} loading="lazy" decoding="async" />
      </a>
      <figcaption>
        <span className="fig__n">
          {prefix}Figure {n}
        </span>
        {chart.title}
      </figcaption>
    </figure>
  );
}

/** A results table from summary.json, cells formatted for reading but never re-computed. */
export function Table({ table, n }: { table: ResultsTable; n: number }) {
  const numeric = numericColumns(table);
  return (
    <div className="tbl" id={`table-${n}`}>
      <p className="tbl__title">
        <span className="fig__n">Table {n}</span>
        {table.title}
      </p>
      <div className="tbl__scroll" tabIndex={0} role="region" aria-label={`Table ${n}: ${table.title}`}>
        <table>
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
                    <td key={ci} className={numeric[ci] ? "is-num" : undefined}>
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
  );
}

/** Decision records: what was decided, the choice, and the evidence exactly as summary.json states it. */
export function Decisions({ decisions }: { decisions: Decision[] }) {
  return (
    <ol className="adr">
      {decisions.map((d, i) => (
        <li key={i} id={`d${i + 1}`} className="adr__item">
          <span className="adr__id">D{i + 1}</span>
          <div>
            <h3>{d.title}</h3>
            <p className="adr__choice">
              <span>Chose</span> {d.choice}
            </p>
            <p className="adr__evidence">
              <Measured text={d.evidence} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
