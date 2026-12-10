import fs from "node:fs";
import path from "node:path";
import type {
  Cell,
  ChartRef,
  Decision,
  GameMedia,
  HeadlineStat,
  LoadedChart,
  LoadedGame,
  ProjectSummary,
  ResultsTable,
  RunsInfo,
  Seeds,
} from "./types";

export const GITHUB_USER = "arifism1";
export const repoUrl = (slug: string) => `https://github.com/${GITHUB_USER}/${slug}`;

const ROOT = process.cwd();
// PORTFOLIO_DATA_DIR lets a local preview point at fixture data outside the repo; builds use data/.
const DATA_DIR = process.env.PORTFOLIO_DATA_DIR || path.join(ROOT, "data");
const PUBLIC_DIR = process.env.PORTFOLIO_PUBLIC_DIR || path.join(ROOT, "public");

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));

/** Chart files are copied to public/charts/<project>-<file> (slashes flattened). */
export const chartFileName = (slug: string, file: string) =>
  `${slug}-${file.replace(/^\.?\/+/, "").replace(/[\\/]+/g, "-")}`;

function readSummary(slug: string): ProjectSummary | null {
  const file = path.join(DATA_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
    return {
      project: str(raw.project) || slug,
      generatedAt: str(raw.generatedAt),
      seeds: (raw.seeds ?? []) as Seeds,
      headline: arr<HeadlineStat>(raw.headline).filter((h) => h && h.label != null),
      tables: arr<ResultsTable>(raw.tables).filter(
        (t) => t && Array.isArray(t.columns) && Array.isArray(t.rows),
      ),
      charts: arr<ChartRef>(raw.charts).filter((c) => c && typeof c.file === "string"),
      decisions: arr<Decision>(raw.decisions).filter((d) => d && d.title != null),
    };
  } catch (err) {
    console.warn(`[data] could not parse data/${slug}.json:`, err);
    return null;
  }
}

const exists = (...parts: string[]) => fs.existsSync(path.join(PUBLIC_DIR, ...parts));

/** Final media lives in public/media/<slug>/; temporary milestone posters in public/media-temp/<slug>/ (never committed). */
function loadMedia(slug: string): GameMedia {
  const pick = (dir: string, names: string[]) => {
    for (const n of names) if (exists(dir, slug, n)) return `/${dir}/${slug}/${n}`;
    return null;
  };
  const finalPoster = pick("media", ["poster.jpg", "poster.png"]);
  const tempPoster = finalPoster ? null : pick("media-temp", ["poster.jpg", "poster.png"]);
  return {
    poster: finalPoster ?? tempPoster,
    posterIsTemp: !finalPoster && !!tempPoster,
    trailerWebm: pick("media", ["trailer.webm"]),
    trailerMp4: pick("media", ["trailer.mp4"]),
    trailerGif: pick("media", ["trailer.gif"]),
  };
}

function readRuns(slug: string): RunsInfo | null {
  const file = path.join(DATA_DIR, `${slug}.runs.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as RunsInfo;
}

export function loadGame(slug: string): LoadedGame {
  const summary = readSummary(slug);
  const hasPlay = exists("play", slug, "index.html");
  const charts: LoadedChart[] = [];
  for (const c of summary?.charts ?? []) {
    const name = chartFileName(slug, c.file);
    if (exists("charts", name)) charts.push({ ...c, src: `/charts/${encodeURIComponent(name)}` });
  }
  return {
    summary,
    runs: readRuns(slug),
    hasPlay,
    chart: charts[0] ?? null,
    charts,
    media: loadMedia(slug),
    repo: repoUrl(slug),
  };
}

/** GitHub URL of a file or folder on the default branch. */
export const repoPath = (slug: string, p: string) => `${repoUrl(slug)}/tree/main/${p}`;
export const commitUrl = (slug: string, sha: string) => `${repoUrl(slug)}/commit/${sha}`;

/** Numbers are formatted for reading; strings from the JSON are shown exactly as written. */
export function fmt(v: Cell | undefined | unknown): string {
  if (v === null || v === undefined) return "n/a";
  if (typeof v === "boolean") return v ? "yes" : "no";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map((x) => fmt(x)).join(", ");
  if (typeof v === "object") {
    // Tolerate {mean, lo, hi} cells from stats.mjs instead of rendering nothing.
    const o = v as Record<string, unknown>;
    if (typeof o.mean === "number") {
      const ci = typeof o.lo === "number" && typeof o.hi === "number" ? ` [${fmt(o.lo)}, ${fmt(o.hi)}]` : "";
      return `${fmt(o.mean)}${ci}`;
    }
    if ("value" in o) return fmt(o.value);
    return "n/a";
  }
  if (typeof v !== "number" || !Number.isFinite(v)) return "n/a";
  if (Number.isInteger(v)) return v.toLocaleString("en-US");
  const a = Math.abs(v);
  if (a >= 1000) return Math.round(v).toLocaleString("en-US");
  if (a >= 100) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  return v.toPrecision(2);
}

const NUMERIC = /^[\s([]*[-+−±~≈<>]?\s*\d[\d,]*(\.\d+)?/;

export const isNumericCell = (v: Cell) =>
  typeof v === "number" || (typeof v === "string" && NUMERIC.test(v));

/** A column is numeric when every non-empty cell starts with a number. */
export function numericColumns(t: ResultsTable): boolean[] {
  return t.columns.map((_, ci) => {
    const cells = t.rows.map((r) => r[ci]).filter((c) => c !== null && c !== undefined && c !== "");
    return cells.length > 0 && cells.every(isNumericCell);
  });
}

export function seedGroups(seeds: Seeds): { label: string; values: string }[] {
  if (Array.isArray(seeds)) return seeds.length ? [{ label: "Seeds", values: seeds.join(", ") }] : [];
  if (typeof seeds === "string" || typeof seeds === "number") return [{ label: "Seeds", values: String(seeds) }];
  if (seeds && typeof seeds === "object") {
    return Object.entries(seeds).map(([k, v]) => ({
      label: k
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .toLowerCase()
        .replace(/^./, (c) => c.toUpperCase()),
      values: Array.isArray(v) ? v.join(", ") : String(v),
    }));
  }
  return [];
}

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return iso;
  return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}
