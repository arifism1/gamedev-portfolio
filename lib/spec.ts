// The requirement sheet on the home page: each study's main requirement, the value the shipped option measured,
// and (where the study has one) the rejected option's value. Every number is parsed out of the strings in
// data/<slug>.json; a string that no longer matches makes the build fail rather than show a stale or made-up value.
import type { ProjectSummary } from "./types";

export interface Interval {
  mean: number;
  lo: number;
  hi: number;
  /** The exact text the value was read from, shown as written. */
  text: string;
}

const NUM = String.raw`-?\d+(?:\.\d+)?`;
// "0.233 [0.217, 0.261] ms" or "19.1% [18.3%, 19.9%]"
const CI = new RegExp(String.raw`(${NUM})\s*%?\s*\[(${NUM})\s*%?,\s*(${NUM})\s*%?\]`);

function need(m: RegExpExecArray | null, what: string, source: string): RegExpExecArray {
  if (!m) throw new Error(`[spec] could not read ${what} from: ${source}`);
  return m;
}

/** Reads "mean [lo, hi]" that follows `after` (a regex) in `text`. */
export function intervalAfter(text: string, after: RegExp, what: string): Interval {
  const start = need(after.exec(text), what, text);
  const rest = text.slice(start.index + start[0].length);
  const m = need(CI.exec(rest), what, text);
  return { mean: Number(m[1]), lo: Number(m[2]), hi: Number(m[3]), text: m[0] };
}

function numberAfter(text: string, re: RegExp, what: string): number {
  return Number(need(re.exec(text), what, text)[1]);
}

export type SpecRow =
  | {
      kind: "track";
      slug: string;
      requirement: string;
      unit: string;
      /** Upper limit (budget) or target band on the same axis. */
      limit?: { value: number; label: string };
      band?: { lo: number; hi: number; label: string };
      shipped: { name: string; value: Interval; extra?: { name: string; value: Interval } };
      rejected?: { name: string; value: Interval };
      verdict: { pass: boolean; text: string };
      source: string;
    }
  | {
      kind: "pips";
      slug: string;
      requirement: string;
      total: number;
      shipped: { name: string; matched: number; text: string };
      rejected: { name: string; matched: number; text: string };
      verdict: { pass: boolean; text: string };
      source: string;
    };

const headline = (s: ProjectSummary, i: number) => {
  const h = s.headline[i];
  if (!h) throw new Error(`[spec] ${s.project} has no headline[${i}]`);
  return { label: h.label, value: String(h.value), detail: h.detail ?? "" };
};

export function buildSpec(get: (slug: string) => ProjectSummary | null): SpecRow[] {
  const rows: SpecRow[] = [];

  const p1 = get("crowd-nav-doors");
  if (p1) {
    const h = headline(p1, 0);
    const budget = numberAfter(h.detail, new RegExp(String.raw`budget (${NUM}) ms`), "nav budget");
    const shipped = intervalAfter(h.value, /^/, "B worst frame");
    const rejected = intervalAfter(h.detail, /vs /, "A* worst frame");
    rows.push({
      kind: "track",
      slug: p1.project,
      requirement: "Worst navigation frame when a shutter moves",
      unit: "ms",
      limit: { value: budget, label: `${budget} ms budget` },
      shipped: { name: "Incremental flow field", value: shipped },
      rejected: { name: "Per-agent A*", value: rejected },
      verdict:
        shipped.hi < budget
          ? { pass: true, text: "Upper CI bound is under the budget" }
          : { pass: false, text: "Over budget" },
      source: "headline[0]",
    });
  }

  const p2 = get("godot-platformer-feel");
  if (p2) {
    const h = headline(p2, 2);
    const fixed = need(/(\d+)\/(\d+)/.exec(h.value), "fixed-step replay matches", h.value);
    const variable = need(/variable dt matched (\d+)\/(\d+)/.exec(h.detail), "variable-dt replay matches", h.detail);
    const total = Number(fixed[2]);
    const matched = Number(fixed[1]);
    rows.push({
      kind: "pips",
      slug: p2.project,
      requirement: "Replays reproduce their end-state hash at 30, 60 and 144 fps",
      total,
      shipped: { name: "Fixed 60 Hz + interpolation", matched, text: `${fixed[1]}/${fixed[2]}` },
      rejected: { name: "Variable dt", matched: Number(variable[1]), text: `${variable[1]}/${variable[2]}` },
      verdict:
        matched === total
          ? { pass: true, text: "All replays match the recording" }
          : { pass: false, text: "Some replays diverge" },
      source: "headline[2]",
    });
  }

  const p3 = get("webxr-interaction-lab");
  if (p3) {
    const h = headline(p3, 4);
    const budget = numberAfter(h.detail, new RegExp(String.raw`the (${NUM}) ms budget`), "frame budget");
    const p95 = intervalAfter(h.detail, /p95 /, "p95 frame work");
    const mean = intervalAfter(h.value, /draw calls, /, "mean frame work");
    rows.push({
      kind: "track",
      slug: p3.project,
      requirement: "Frame work of the shipped XR scene, 95th percentile",
      unit: "ms",
      limit: { value: budget, label: `${budget} ms (72 fps)` },
      shipped: { name: "p95", value: p95, extra: { name: "mean", value: mean } },
      verdict:
        p95.hi < budget
          ? { pass: true, text: "Upper CI bound is under the budget" }
          : { pass: false, text: "Over budget" },
      source: "headline[4]",
    });
  }

  const p4 = get("procgen-balance-sim");
  if (p4) {
    const h = headline(p4, 0);
    const band = need(new RegExp(String.raw`(${NUM})[–-](${NUM})% wins`).exec(h.label), "win-rate band", h.label);
    const lo = Number(band[1]);
    const hi = Number(band[2]);
    const before = intervalAfter(h.detail, /^Before[^:]*:[^,]*, /, "naive win rate");
    const after = intervalAfter(h.detail, /After[^:]*: /, "tuned win rate");
    rows.push({
      kind: "track",
      slug: p4.project,
      requirement: "Win rate on held-out seeds, played by the bot on the real rules",
      unit: "%",
      band: { lo, hi, label: `${lo}–${hi}% target` },
      shipped: { name: "Tuned knobs", value: after },
      rejected: { name: "Naive knobs", value: before },
      verdict:
        after.lo >= lo && after.hi <= hi
          ? { pass: true, text: "The whole CI is inside the band" }
          : { pass: false, text: "Outside the target band" },
      source: "headline[0]",
    });
  }

  return rows;
}

/** A readable axis: 0 to a round number just above the largest value. */
export function axisFor(values: number[], unit: string): { max: number; ticks: number[] } {
  if (unit === "%") return { max: 100, ticks: [0, 25, 50, 75, 100] };
  const top = Math.max(...values) * 1.08;
  const steps = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50];
  const step = steps.find((s) => top / s <= 6) ?? 100;
  const max = Math.ceil(top / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(Number(t.toFixed(6)));
  return { max, ticks };
}
