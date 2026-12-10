#!/usr/bin/env node
// Reads the run metadata every raw benchmark file records (machine, runtime, git SHA, start time, load average)
// and writes data/<project>.runs.json. Nothing is computed here beyond collecting and de-duplicating those fields.
//   ../<project>/results/raw/*.json -> data/<project>.runs.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SITE, "..");
const PROJECTS = ["crowd-nav-doors", "godot-platformer-feel", "webxr-interaction-lab", "procgen-balance-sim"];

/** The four projects record the same facts under slightly different keys. */
function normalize(file, j) {
  const m = j.env ?? j.meta ?? j;
  const godot = m.godot ?? j.godot;
  const date = m.date ?? m.startedAt ?? m.generated_at ?? j.generated_at ?? null;
  return {
    file,
    cpu: m.cpu ?? null,
    cores: m.cores ?? m.cpu_count ?? null,
    runtime: godot ? `Godot ${godot}` : m.node ? `Node ${m.node}` : null,
    gitSha: m.gitSha ?? m.git_sha ?? null,
    // bench.gd writes Time.get_datetime_string_from_system(true): UTC without a zone suffix.
    date: date && !/(Z|[+-]\d\d:?\d\d)$/.test(date) ? `${date}Z` : date,
    load1: Array.isArray(m.loadavg) ? m.loadavg[0] : null,
    renderer: m.renderer ?? j.renderer ?? null,
  };
}

const uniq = (xs) => [...new Set(xs.filter((x) => x !== null && x !== undefined))];

for (const slug of PROJECTS) {
  const dir = path.join(ROOT, slug, "results", "raw");
  if (!fs.existsSync(dir)) {
    console.log(`[runs] ${slug.padEnd(22)} no results/raw, skipped`);
    continue;
  }
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const runs = files.map((f) => normalize(f, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))));
  const dates = runs.map((r) => r.date).filter(Boolean).sort();
  const loads = runs.map((r) => r.load1).filter((x) => typeof x === "number");
  const out = {
    project: slug,
    rawFiles: runs.length,
    cpus: uniq(runs.map((r) => r.cpu)),
    cores: uniq(runs.map((r) => r.cores)),
    runtimes: uniq(runs.map((r) => r.runtime)),
    gitShas: uniq(runs.map((r) => r.gitSha)),
    renderers: uniq(runs.map((r) => r.renderer)),
    firstRun: dates[0] ?? null,
    lastRun: dates[dates.length - 1] ?? null,
    load1: loads.length ? { min: Math.min(...loads), max: Math.max(...loads) } : null,
    runs,
  };
  fs.writeFileSync(path.join(SITE, "data", `${slug}.runs.json`), JSON.stringify(out, null, 2) + "\n");
  console.log(`[runs] ${slug.padEnd(22)} ${runs.length} raw files, commits ${out.gitShas.join(", ")}`);
}
