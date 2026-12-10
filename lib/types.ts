// Shape of data/<project>.json, copied verbatim from each project's results/summary.json.

export type Cell = string | number | boolean | null;

export interface HeadlineStat {
  label: string;
  value: string | number;
  detail?: string;
}

export interface ResultsTable {
  title: string;
  columns: string[];
  rows: Cell[][];
}

export interface ChartRef {
  file: string;
  title: string;
}

export interface Decision {
  title: string;
  choice: string;
  evidence: string;
}

export type Seeds =
  | number[]
  | string
  | number
  | Record<string, number[] | number | string>;

export interface ProjectSummary {
  project: string;
  generatedAt: string;
  seeds: Seeds;
  headline: HeadlineStat[];
  tables: ResultsTable[];
  charts: ChartRef[];
  decisions: Decision[];
}

export interface GameMedia {
  /** Poster image URL (JPEG when sync could make one), or null for the drawn fallback. */
  poster: string | null;
  /** True when the poster is a temporary milestone screenshot, not final key art. */
  posterIsTemp: boolean;
  trailerWebm: string | null;
  trailerMp4: string | null;
  trailerGif: string | null;
}

export interface LoadedGame {
  summary: ProjectSummary | null;
  hasPlay: boolean;
  chart: (ChartRef & { src: string }) | null;
  media: GameMedia;
  repo: string;
}
