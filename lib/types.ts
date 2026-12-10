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

export interface ProjectMeta {
  slug: string;
  title: string;
  tags: string[];
  summary: string;
  question: string;
  accent: string;
  playNote: string;
  motif: "doors" | "jump" | "throw" | "dungeon";
}

export interface LoadedProject {
  meta: ProjectMeta;
  summary: ProjectSummary | null;
  hasPlay: boolean;
  chart: (ChartRef & { src: string }) | null;
  repo: string;
}
