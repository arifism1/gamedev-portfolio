#!/usr/bin/env node
// Audits the built site (out/) for numbers that do not come from the result files.
// Every numeric token in visible text that has a decimal point, a %, three or more digits, or a unit must
// appear in data/*.json or in the text of a result figure in public/charts (as written, or as lib/data.ts
// fmt() would print a JSON number). Code blocks
// (commands, test names, file names) are skipped: they quote the repositories verbatim.
// Exits 1 and lists the tokens it cannot trace.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(SITE, "out");

// Same formatting as fmt() in lib/data.ts.
function fmt(v) {
  if (Number.isInteger(v)) return v.toLocaleString("en-US");
  const a = Math.abs(v);
  if (a >= 1000) return Math.round(v).toLocaleString("en-US");
  if (a >= 100) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  return v.toPrecision(2);
}

const corpus = [];
const walk = (v) => {
  if (typeof v === "string") corpus.push(v);
  else if (typeof v === "number") corpus.push(String(v), fmt(v), v.toFixed(2));
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
for (const f of fs.readdirSync(path.join(SITE, "data")).filter((f) => f.endsWith(".json"))) {
  walk(JSON.parse(fs.readFileSync(path.join(SITE, "data", f), "utf8")));
}
// The result figures' own text (titles, subtitles, axis labels) also comes from the benchmark summaries.
for (const f of fs.readdirSync(path.join(SITE, "public", "charts")).filter((f) => f.endsWith(".svg"))) {
  const svg = fs.readFileSync(path.join(SITE, "public", "charts", f), "utf8");
  for (const m of svg.matchAll(/>([^<]+)</g)) corpus.push(m[1]);
}
// Whole numbers only: "7.777" must appear as a number in the data, not as part of "17.7771".
const known = new Set();
for (const m of corpus.join("\n").replace(/[−]/g, "-").matchAll(/(?<![\d.])-?\d[\d,]*(?:\.\d+)?/g)) {
  known.add(m[0]);
  known.add(m[0].replace(/,/g, ""));
  known.add(m[0].replace(/^-/, ""));
  known.add(m[0].replace(/^-/, "").replace(/,/g, ""));
}

const pages = [];
const collect = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["_next", "play", "media", "charts"].includes(e.name)) continue;
      collect(p);
    } else if (e.name.endsWith(".html")) pages.push(p);
  }
};
collect(OUT);

const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<(pre|code|kbd)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (m) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&nbsp;": " ", "&#x27;": "'", "&quot;": '"' })[m] ?? " ")
    .replace(/\s+/g, " ");

const TOKEN = /(?<![\w.])[-−]?\d[\d,]*(?:\.\d+)?(?:\s?%|\s?(?:ms|px|cm|mm|fps|Hz|s)\b)?/g;
let bad = 0;
for (const file of pages) {
  const text = visibleText(fs.readFileSync(file, "utf8"));
  const misses = new Set();
  for (const m of text.matchAll(TOKEN)) {
    const tok = m[0].trim().replace(/−/g, "-");
    const num = tok.match(/^-?[\d,]+(?:\.\d+)?/)[0];
    const interesting = /\./.test(num) || /%|ms|px|cm|mm|fps|Hz|s$/.test(tok) || num.replace(/[,-]/g, "").length >= 3;
    if (!interesting) continue;
    if (known.has(num) || known.has(num.replace(/,/g, "")) || known.has(num.replace(/^-/, ""))) continue;
    misses.add(tok);
  }
  const rel = path.relative(OUT, file);
  if (misses.size) {
    bad += misses.size;
    console.log(`[numbers] ${rel}: ${[...misses].join(" | ")}`);
  } else console.log(`[numbers] ${rel}: ok`);
}
if (bad) {
  console.log(`[numbers] ${bad} token(s) not found in the result files`);
  process.exit(1);
}
console.log("[numbers] every number traces to the result files");
