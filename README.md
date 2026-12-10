# gamedev-portfolio

Portfolio site for four browser games: Shutter Siege ([crowd-nav-doors](https://github.com/arifism1/crowd-nav-doors)), Coyote Time ([godot-platformer-feel](https://github.com/arifism1/godot-platformer-feel)), Knockdown Alley ([webxr-interaction-lab](https://github.com/arifism1/webxr-interaction-lab)) and Depths ([procgen-balance-sim](https://github.com/arifism1/procgen-balance-sim)). Games come first: a trailer reel, a card per game and a page per game with a click-to-load embed, controls, features and credits. Each page ends with an "Under the hood" section whose numbers are rendered from that repo's `results/summary.json`; nothing on the site is typed by hand.

Live: https://gamedev-portfolio-eight.vercel.app

## Layout

- `content/games.ts`: all copy (names, pitches, controls, features, platforms, credits). No numbers.
- `data/<repo>.json`: each repo's `results/summary.json`, the only source of figures.
- `public/play/<repo>/`: playable builds, embedded at `/play/<repo>/`.
- `public/media/<repo>/`: `trailer.webm`, `trailer.mp4`, `trailer.gif`, `poster.png` (+ a smaller `poster.jpg`).
- Pages: `/` and `/games/<repo>/` (static export).

## Run

```sh
npm ci
npm run sync    # copy results, charts, builds and media from the sibling repos
npm run og      # optional: public/og.png share image from the final posters (needs Playwright)
npm run build   # static export to out/
vercel --prod   # deploy
```

A game without `data/<repo>.json` shows a "Benchmarks running" state instead of numbers. Without a poster, cards draw their own fallback art; without a trailer, the reel shows the poster. Videos stay unloaded until the reel is on screen and never autoplay for visitors who prefer reduced motion.

Next.js 16 (App Router, static export), plain CSS, no client libraries beyond React.

Built with Claude Code assistance.
