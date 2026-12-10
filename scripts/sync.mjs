#!/usr/bin/env node
// Copies each project's results and playable build into this site.
//   ../<project>/results/summary.json   -> data/<project>.json
//   ../<project>/results/<chart file>   -> public/charts/<project>-<file>   (every chart listed in summary.json)
//   ../<project>/dist/ (or Godot build/web/) -> public/play/<project>/      (old copy deleted first)
//   ../<project>/media/{trailer.webm,trailer.mp4,trailer.gif,poster.png or trailer-poster.png} -> public/media/<project>/
//     (the poster is always saved as poster.png, plus a smaller poster.jpg via sips when that is smaller)
//   No final poster yet? The newest milestone screenshot in $ROOT/.cache/review/<project>/ becomes a TEMPORARY
//   poster in public/media-temp/<project>/ (git- and vercel-ignored, so it never ships as final art).
// Nothing is deleted for a project whose source is missing, so a partial sync never blanks the site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SITE, "..");

const PROJECTS = [
  { slug: "crowd-nav-doors", build: "dist", tempPoster: ["title", "gameplay"] },
  { slug: "godot-platformer-feel", build: "build/web", tempPoster: ["title", "gameplay"] },
  { slug: "webxr-interaction-lab", build: "dist", tempPoster: ["title", "round"] },
  { slug: "procgen-balance-sim", build: "dist", tempPoster: ["gameplay", "title"] },
];
// Destination name -> accepted source names (first found wins). trailer-poster.png is a gameplay frame used as the poster.
const MEDIA = {
  "trailer.webm": ["trailer.webm"],
  "trailer.mp4": ["trailer.mp4"],
  "trailer.gif": ["trailer.gif"],
  "poster.png": ["poster.png", "trailer-poster.png"],
};
const MEDIA_FILES = Object.keys(MEDIA);

/** Writes a web-sized JPEG next to a PNG poster (macOS sips). Returns false when sips is unavailable. */
function makeJpeg(png, jpg) {
  try {
    const w = Number(/pixelWidth: (\d+)/.exec(execFileSync("sips", ["-g", "pixelWidth", png], { encoding: "utf8" }))?.[1]);
    const args = ["-s", "format", "jpeg", "-s", "formatOptions", "84"];
    if (w > 1280) args.push("-Z", "1280");
    execFileSync("sips", [...args, png, "--out", jpg], { stdio: "ignore" });
    // Pixel art compresses better as PNG: keep the JPEG only when it is actually smaller.
    if (fs.statSync(jpg).size >= fs.statSync(png).size) {
      fs.rmSync(jpg);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** Newest milestone screenshot (m<N>-<kind>.png), preferring the kinds in order. */
function milestoneShot(slug, kinds) {
  const dir = path.join(ROOT, ".cache", "review", slug);
  if (!fs.existsSync(dir)) return null;
  const shots = fs
    .readdirSync(dir)
    .map((f) => ({ f, m: /^m(\d+)-(.+)\.png$/.exec(f) }))
    .filter((x) => x.m)
    .map((x) => ({ file: path.join(dir, x.f), milestone: Number(x.m[1]), kind: x.m[2] }));
  if (!shots.length) return null;
  const top = Math.max(...shots.map((s) => s.milestone));
  const latest = shots.filter((s) => s.milestone === top);
  for (const k of kinds) {
    const hit = latest.find((s) => s.kind === k);
    if (hit) return hit.file;
  }
  return latest[0].file;
}

const chartFileName = (slug, file) =>
  `${slug}-${file.replace(/^\.?\/+/, "").replace(/[\\/]+/g, "-")}`;

const rel = (p) => path.relative(ROOT, p);
const log = (slug, msg) => console.log(`[sync] ${slug.padEnd(22)} ${msg}`);

const chartsDir = path.join(SITE, "public", "charts");
const dataDir = path.join(SITE, "data");
fs.mkdirSync(chartsDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

let problems = 0;

for (const { slug, build, tempPoster } of PROJECTS) {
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

  // 4. media (trailers + poster) -> public/media/<slug>/
  const mediaSrc = path.join(projDir, "media");
  const mediaDest = path.join(SITE, "public", "media", slug);
  const tempDest = path.join(SITE, "public", "media-temp", slug);
  const sources = Object.fromEntries(
    MEDIA_FILES.map((dest) => [dest, MEDIA[dest].find((src) => fs.existsSync(path.join(mediaSrc, src)))]),
  );
  const found = MEDIA_FILES.filter((f) => sources[f]);
  if (found.length) {
    fs.rmSync(mediaDest, { recursive: true, force: true });
    fs.mkdirSync(mediaDest, { recursive: true });
    for (const f of found) {
      fs.copyFileSync(path.join(mediaSrc, sources[f]), path.join(mediaDest, f));
      const mb = (fs.statSync(path.join(mediaDest, f)).size / 1048576).toFixed(1);
      log(slug, `media     <- ${rel(path.join(mediaSrc, sources[f]))}${sources[f] !== f ? ` as ${f}` : ""} (${mb} MB)`);
    }
    if (found.includes("poster.png") && makeJpeg(path.join(mediaDest, "poster.png"), path.join(mediaDest, "poster.jpg")))
      log(slug, `media     poster.jpg made from poster.png`);
  }
  const missing = MEDIA_FILES.filter((f) => !found.includes(f));
  if (missing.length) log(slug, `media     missing ${missing.join(", ")} in ${rel(mediaSrc)}/`);

  if (fs.existsSync(path.join(mediaDest, "poster.png"))) {
    fs.rmSync(tempDest, { recursive: true, force: true });
  } else {
    const shot = milestoneShot(slug, tempPoster);
    if (shot) {
      fs.rmSync(tempDest, { recursive: true, force: true });
      fs.mkdirSync(tempDest, { recursive: true });
      fs.copyFileSync(shot, path.join(tempDest, "poster.png"));
      makeJpeg(path.join(tempDest, "poster.png"), path.join(tempDest, "poster.jpg"));
      log(slug, `media     TEMP poster <- ${rel(shot)} (not committed, not deployed)`);
    } else {
      log(slug, `media     no poster at all; pages draw a fallback`);
    }
  }
}

console.log(problems ? `[sync] done with ${problems} problem(s)` : "[sync] done");
