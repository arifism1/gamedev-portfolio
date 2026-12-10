#!/usr/bin/env node
// Copies each project's results and playable build into this site.
//   ../<project>/results/summary.json   -> data/<project>.json
//   ../<project>/results/<chart file>   -> public/charts/<project>-<file>   (every chart listed in summary.json)
//   ../<project>/dist/ (or Godot build/web/) -> public/play/<project>/      (old copy deleted first)
// Nothing is deleted for a project whose source is missing, so a partial sync never blanks the site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SITE, "..");

const PROJECTS = [
  { slug: "crowd-nav-doors", build: "dist" },
  { slug: "godot-platformer-feel", build: "build/web" },
  { slug: "webxr-interaction-lab", build: "dist" },
  { slug: "procgen-balance-sim", build: "dist" },
];

const chartFileName = (slug, file) =>
  `${slug}-${file.replace(/^\.?\/+/, "").replace(/[\\/]+/g, "-")}`;

const rel = (p) => path.relative(ROOT, p);
const log = (slug, msg) => console.log(`[sync] ${slug.padEnd(22)} ${msg}`);

const chartsDir = path.join(SITE, "public", "charts");
const dataDir = path.join(SITE, "data");
fs.mkdirSync(chartsDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

let problems = 0;

for (const { slug, build } of PROJECTS) {
  const projDir = path.join(ROOT, slug);
  if (!fs.existsSync(projDir)) {
    log(slug, `missing project folder ${rel(projDir)}`);
    continue;
  }

  // 1. summary.json -> data/<slug>.json
  const summaryPath = path.join(projDir, "results", "summary.json");
  if (fs.existsSync(summaryPath)) {
    let summary;
    try {
      summary = JSON.parse(fs.readFileSync(summaryPath, "utf8"));
    } catch (err) {
      log(slug, `summary.json is not valid JSON (${err.message}); skipped`);
      problems++;
    }
    if (summary) {
      const missingKeys = ["project", "generatedAt", "seeds", "headline", "tables", "charts", "decisions"].filter(
        (k) => !(k in summary),
      );
      if (missingKeys.length) log(slug, `warning: summary.json lacks keys: ${missingKeys.join(", ")}`);
      fs.copyFileSync(summaryPath, path.join(dataDir, `${slug}.json`));
      log(slug, `data      <- ${rel(summaryPath)}`);

      // 2. charts listed in summary.json
      for (const f of fs.readdirSync(chartsDir)) {
        if (f.startsWith(`${slug}-`)) fs.rmSync(path.join(chartsDir, f));
      }
      const charts = Array.isArray(summary.charts) ? summary.charts : [];
      for (const c of charts) {
        if (!c || typeof c.file !== "string") continue;
        const src = path.join(projDir, "results", c.file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(chartsDir, chartFileName(slug, c.file)));
          log(slug, `chart     <- ${rel(src)}`);
        } else {
          log(slug, `chart     missing ${rel(src)}`);
          problems++;
        }
      }
    }
  } else {
    log(slug, `data      missing ${rel(summaryPath)} (section shows "Benchmarks running")`);
  }

  // 3. playable build -> public/play/<slug>/
  const buildDir = path.join(projDir, build);
  const dest = path.join(SITE, "public", "play", slug);
  const htmlFiles = fs.existsSync(buildDir) ? fs.readdirSync(buildDir).filter((f) => f.endsWith(".html")) : [];
  if (htmlFiles.length) {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(buildDir, dest, { recursive: true });
    if (!fs.existsSync(path.join(dest, "index.html"))) {
      // Godot names the page after the export preset; the site always loads index.html.
      if (htmlFiles.length === 1) {
        fs.copyFileSync(path.join(dest, htmlFiles[0]), path.join(dest, "index.html"));
        log(slug, `play      copied ${htmlFiles[0]} to index.html`);
      } else {
        log(slug, `play      warning: no index.html among ${htmlFiles.join(", ")}`);
        problems++;
      }
    }
    let bytes = 0;
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p);
        else bytes += fs.statSync(p).size;
      }
    };
    walk(dest);
    log(slug, `play      <- ${rel(buildDir)} (${(bytes / 1048576).toFixed(1)} MB)`);
  } else {
    log(slug, `play      missing ${rel(buildDir)}/index.html (poster shows "not published yet")`);
  }
}

console.log(problems ? `[sync] done with ${problems} problem(s)` : "[sync] done");
