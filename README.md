# gamedev-portfolio

Portfolio site for four game-engineering studies, each measured on seeded benchmarks and shipped in a browser game: crowd navigation ([crowd-nav-doors](https://github.com/arifism1/crowd-nav-doors), shipped in Shutter Siege), jump forgiveness and a deterministic loop ([godot-platformer-feel](https://github.com/arifism1/godot-platformer-feel), Coyote Time), WebXR throwing, locomotion and draw calls ([webxr-interaction-lab](https://github.com/arifism1/webxr-interaction-lab), Knockdown Alley), and procedural generation with a tuned difficulty curve ([procgen-balance-sim](https://github.com/arifism1/procgen-balance-sim), Depths).

The overview opens with a requirement sheet: each study's main requirement plotted against what the shipped option measured, with its 95% bootstrap interval and the option it replaced. Below it are the studies, a log of every recorded decision, the shared method and the shipped games. Each study page has the problem and requirements, the options measured, a system map, decision records, every figure and table, the run metadata (machine, runtime, commit, time, load), the tests that pin the behaviour, the commands to reproduce, and the playable game.

Live: https://gamedev-portfolio-eight.vercel.app

## Where the numbers come from

- `data/<repo>.json`: each repo's `results/summary.json`, copied verbatim. Headlines, decisions, tables and figure titles render from it.
- `data/<repo>.runs.json`: the metadata every raw benchmark file records (`results/raw/*.json`), collected by `scripts/provenance.mjs`.
- `lib/spec.ts`: reads the requirement-sheet values out of the summary strings. If a string stops matching, the build fails instead of showing a stale value.
- `scripts/check-numbers.mjs`: audits the built pages. Every number with a decimal point, a %, a unit or three or more digits must appear in the result files; code blocks (commands, test names) are skipped.
- `content/studies.ts` and `content/games.ts`: all prose. The only figures there are design inputs (budgets, limits, seed sets), each of which also appears in the result files.

## Layout

- Pages: `/` (overview), `/studies/<repo>/`, `/figures/` (static export). Old `/games/<repo>/` links redirect to the study pages (`vercel.json`).
- `public/charts/`: every SVG figure from each repo's `results/`.
- `public/play/<repo>/`: playable builds, loaded only when a visitor presses play.
- `public/media/<repo>/`: posters and trailers.

## Run

```sh
npm ci
npm run sync            # copy results, charts, builds and media from the sibling repos, then collect run metadata
npm run build           # static export to out/
npm run check:numbers   # every number on the built pages traces to the result files
node ../_tools/serve.mjs out 4310 &
node scripts/og.mjs http://localhost:4310/   # optional: public/og.png share image from the requirement sheet (needs Playwright)
vercel --prod           # deploy
```

Next.js 16 (App Router, static export), plain CSS, Recursive as the only typeface (its MONO axis sets every measured value), no client libraries beyond React.

Built with Claude Code assistance.
