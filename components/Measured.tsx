import { Fragment } from "react";

// A measured value as it appears in summary.json prose: a number, optional %, an optional [lo, hi] interval and
// an optional unit, or a count like 4/6. Digits glued to letters (B0, quad-3, mean-10) are names, not values, and stay plain.
const VALUE =
  /(?<![\w.\-−/])(?:\d+\/\d+|[-−]?\d[\d,]*(?:\.\d+)?\s?%?(?:\s?\[[^\]]+\])?(?:\s?(?:ms|px\/s|px|cm|mm|pp|agents\/s|°\/s|ticks|s)\b)?)(?![\w/])/g;

/** Renders summary.json text with each measured value set in the data face. The text itself is unchanged. */
export default function Measured({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(VALUE)) {
    const i = m.index ?? 0;
    if (i > last) out.push(<Fragment key={`t${i}`}>{text.slice(last, i)}</Fragment>);
    out.push(
      <span key={`v${i}`} className="val">
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return <>{out}</>;
}
