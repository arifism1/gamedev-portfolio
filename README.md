# gamedev-portfolio

Portfolio site for four benchmarked game systems: [crowd-nav-doors](https://github.com/arifism1/crowd-nav-doors), [godot-platformer-feel](https://github.com/arifism1/godot-platformer-feel), [webxr-interaction-lab](https://github.com/arifism1/webxr-interaction-lab) and [procgen-balance-sim](https://github.com/arifism1/procgen-balance-sim). Each section embeds the playable build on click and renders its numbers from that project's `results/summary.json`; nothing on the page is typed by hand.

Live: https://gamedev-portfolio-eight.vercel.app

## Run

```sh
npm ci
npm run sync    # copy ../<project>/results/summary.json, charts and playable builds into data/ and public/
npm run build   # static export to out/
vercel --prod   # deploy
```

A project without `data/<project>.json` shows a "Benchmarks running" state instead of numbers.

Next.js 16 (App Router, static export), plain CSS, no client libraries beyond React.

Built with Claude Code assistance.
