// Engineering copy for each study. Like content/games.ts, it carries no results: every measured value on the
// site is read from data/<slug>.json (results/summary.json) or data/<slug>.runs.json (raw-file metadata).
// The only figures written here are design inputs (budgets, limits, seed sets, command-line flags), and each of
// those also appears in the study's own summary.json or raw files.

export interface OptionGroup {
  /** What is being chosen, e.g. "Navigation". */
  axis: string;
  options: { id?: string; name: string; how: string; shipped?: boolean }[];
}

export interface SystemMap {
  core: { name: string; path: string; note: string; modules: { name: string; does: string }[] };
  runtime: { name: string; does: string };
  bench: { name: string; does: string; entries: string[] };
  results: { name: string; does: string };
  /** One sentence on what the game and the benchmarks share. */
  shared: string;
}

export interface Study {
  slug: string;
  /** The engineering problem, used as the study title. */
  title: string;
  /** Short title for tables and navigation. */
  short: string;
  question: string;
  /** Plain-words framing of the problem, one or two paragraphs. */
  problem: string[];
  /** Requirements the options are judged against. */
  requirements: string[];
  optionGroups: OptionGroup[];
  system: SystemMap;
  /** Test names quoted from the repo, with the file they live in. */
  verification: { file: string; tests: string[] };
  /** Commands quoted from the README's Reproduce section. */
  reproduce: string;
  stack: string[];
  /** The headline in summary.json the study card leads with. */
  leadHeadline: number;
}

export const STUDIES: Study[] = [
  {
    slug: "crowd-nav-doors",
    title: "Crowd navigation through timed shutters",
    short: "Crowd navigation",
    question: "Per-agent A*, a shared flow field or a hybrid, when the doors keep moving?",
    problem: [
      "Sixty enemies cross a tile map toward an arena through two doorways. Each doorway has a shutter on a timer, and barricades drop mid-run, so the walkable grid changes many times a minute. Every change forces navigation work, and that work lands in a single frame.",
      "The study measures which navigation approach keeps those change frames cheap without letting enemies jam against a closed door or arrive late, and whether local avoidance is worth its cost.",
    ],
    requirements: [
      "Navigation stays within 1 ms per frame, including the frames where a shutter moves.",
      "No enemy pushes against a closed shutter for more than 2 s.",
      "Every enemy reaches the arena within 20 s.",
    ],
    optionGroups: [
      {
        axis: "Navigation",
        options: [
          { id: "A", name: "Per-agent A*", how: "Each enemy plans its own path (octile heuristic, binary heap) and re-plans when a changed tile crosses it." },
          { id: "B0", name: "Flow field, full rebuild", how: "One Dijkstra field toward the arena, rebuilt from scratch on every grid change. The naive baseline." },
          { id: "B", name: "Flow field, incremental repair", how: "The same field, but only the region a change affects is re-relaxed.", shipped: true },
          { id: "C", name: "Hybrid, time-sliced", how: "The repair is spread over frames under a tile budget; enemies inside the still-dirty region use short local A* until it catches up." },
        ],
      },
      {
        axis: "Local avoidance",
        options: [
          { name: "Off", how: "Enemies follow the field and overlap freely in the doorway." },
          { name: "Separation + VO-lite", how: "Separation plus velocity-obstacle-style steering, measured for overlap removed against throughput lost.", shipped: true },
        ],
      },
    ],
    system: {
      core: {
        name: "Simulation core",
        path: "src/sim",
        note: "Engine-free, seeded, fixed dt of 1/60 s",
        modules: [
          { name: "Grid", does: "Walls, shutters and barricades; emits dirty-tile change events" },
          { name: "NavStrategy", does: "A, B0, B and C behind one interface" },
          { name: "Avoidance", does: "Separation and VO-lite steering" },
          { name: "GameSim", does: "Waves, turrets, scrap, shutter heat, brutes" },
          { name: "Scripted defender", does: "Scatter, guard and fortify strategies" },
        ],
      },
      runtime: { name: "Phaser 3 scenes", does: "SimView renderer, HUD and an engineering overlay with flow-field arrows and live navigation cost" },
      bench: {
        name: "bench/*.ts",
        does: "Seeds and repetitions, written to results/raw",
        entries: ["bench.ts", "tuneHybrid.ts", "scaling.ts", "crowdScale.ts", "difficulty.ts"],
      },
      results: { name: "tools/summarize.mjs", does: "Bootstrap intervals, decision rules, summary.json and SVG figures" },
      shared: "The game and the benchmarks step the same simulation; Phaser only draws it.",
    },
    verification: {
      file: "tests/*.test.ts (Vitest)",
      tests: [
        "returns optimal octile paths on random small grids (vs Bellman-Ford oracle)",
        "full rebuild matches the Bellman-Ford oracle",
        "incremental repair == full rebuild after random change sequences (40 seeds x 30 batches)",
        "time-sliced repair converges to the same field",
        "B (incremental) and B0 (full rebuild) produce identical crowds",
        "work counters are deterministic",
        "the build preview predicts the re-route a barricade causes",
      ],
    },
    reproduce: `npm ci
npm run typecheck && npm test            # tsc + Vitest

# Full benchmark (the quick variant is for smoke checks only)
for a in A B0 B C; do for v in off on; do
  npx tsx bench/bench.ts --approach $a --avoid $v --seeds 1,2,3,101,102,103 --duration 60 --reps 5 --out results/raw
done; done
npx tsx bench/tuneHybrid.ts               # C knob sweep, tuning seeds only
npx tsx bench/scaling.ts                  # field update cost vs map size
npx tsx bench/crowdScale.ts               # game-scale crowds, B + avoidance
npx tsx bench/difficulty.ts               # scripted defender x 3 strategies x every sector
node tools/summarize.mjs                  # results/summary.json, tables.md, *.svg`,
    stack: ["TypeScript", "Phaser 3", "Vite", "Vitest", "Playwright"],
    leadHeadline: 0,
  },
  {
    slug: "godot-platformer-feel",
    title: "Jump forgiveness and a deterministic game loop",
    short: "Platformer feel",
    question: "How forgiving should a jump be, and which timestep keeps a replay exact?",
    problem: [
      "Coyote time (jumping just after leaving a ledge) and a jump buffer (a press just before landing still counts) make a platformer feel fair, but large windows let players jump from thin air. A seeded input bot with human-like timing error plays every hard jump across a grid of window sizes to find where extra forgiveness stops paying.",
      "The same controller has to replay a recorded run exactly, for the ghost of your best run and for headless tests, whatever the display's frame rate. Three game-loop designs are run at three frame rates with jittered frame times and compared by replay hash and on-screen smoothness.",
    ],
    requirements: [
      "A recorded replay reproduces its end-state hash at 30, 60 and 144 fps.",
      "Windows are the smallest pair near the top of the success curve (knee rule), confirmed on held-out seeds.",
      "Every level is solvable; medal times come from a solver, not from guesses.",
    ],
    optionGroups: [
      {
        axis: "Jump windows",
        options: [
          { name: "Coyote time × jump buffer", how: "Every pair from 0 to 10 ticks in steps of 2, played on each hard jump by a bot with Gaussian timing error.", shipped: true },
        ],
      },
      {
        axis: "Game loop",
        options: [
          { name: "Fixed 60 Hz + interpolation", how: "Accumulator steps the sim at 60 Hz; drawing blends the last two states.", shipped: true },
          { name: "Fixed 60 Hz, no interpolation", how: "Same fixed step, drawn at the latest state." },
          { name: "Variable dt", how: "The sim steps by each frame's measured delta." },
        ],
      },
    ],
    system: {
      core: {
        name: "Simulation core",
        path: "sim/",
        note: "RefCounted GDScript, no scene tree, no move_and_slide",
        modules: [
          { name: "TilemapData", does: "ASCII levels: tiles, gems, saws, lifts, crumbles" },
          { name: "PlayerSim.step(input, dt)", does: "AABB against tiles, coyote and buffer windows, events" },
          { name: "InputBot", does: "Seeded Gaussian press-timing error" },
          { name: "Replay", does: "Per-tick inputs and state_hash()" },
        ],
      },
      runtime: { name: "Godot 4 game", does: "FixedStepper with interpolated drawing, particles, audio and a ghost of your best run" },
      bench: {
        name: "godot --headless",
        does: "Raw JSON per experiment and seed",
        entries: ["bench/bench.gd", "bench/solve_levels.gd (beam search)"],
      },
      results: { name: "tools/summarize.mjs", does: "Bootstrap intervals, knee rule, tie rule, summary.json and SVG figures" },
      shared: "The game, the headless tests and the benchmarks step the same PlayerSim; the scene only draws it.",
    },
    verification: {
      file: "tests/run_tests.gd (godot --headless)",
      tests: [
        "test_replay_hash_matches_recording",
        "test_fixed_step_replay_is_fps_independent",
        "test_variable_dt_diverges",
        "test_coyote_window_is_exact",
        "test_buffer_window_is_exact",
        "test_hard_jumps_solvable_with_perfect_timing",
        "test_bot_is_seeded",
      ],
    },
    reproduce: `npm install                                  # @playwright/test only
npm test                                     # headless Godot tests
godot --headless --path . -s res://bench/solve_levels.gd            # prove every level is solvable
npm run bench                                # all experiments and seeds -> results/raw/*.json
npm run summarize                            # results/summary.json, tables.md, *.svg
npm run export:web                           # build/web/index.html`,
    stack: ["Godot 4", "GDScript", "WebAssembly", "Node", "Playwright"],
    leadHeadline: 1,
  },
  {
    slug: "webxr-interaction-lab",
    title: "Throwing, locomotion and draw calls in WebXR",
    short: "WebXR interaction",
    question: "Which throw estimator, which locomotion and which draw strategy fit a headset?",
    problem: [
      "A thrown object's release velocity has to be estimated from a few frames of noisy controller tracking. Averaging reduces noise but lags behind a fast swing; a single frame is current but noisy. Estimators are compared on seeded scripted swings by where the ball would land.",
      "The same lab measures how far teleport and smooth locomotion move the player per route and how much artificial motion each causes, and how plain meshes, instancing and merged geometry fit the frame budget of a 72 fps headset.",
    ],
    requirements: [
      "The shipped scene's frame work stays within 13.9 ms, the 72 fps budget.",
      "Throws are judged by median miss distance at the target plane under seeded tracking noise.",
      "Comfort is judged by proxies: artificial motion, peak turn rate and visible flow.",
    ],
    optionGroups: [
      {
        axis: "Throw velocity",
        options: [
          { name: "Last frame", how: "Velocity of the newest frame interval only: no lag, full noise." },
          { name: "Mean of N", how: "Mean of the last N per-frame velocities, the common ring-buffer approach." },
          { name: "Least-squares line", how: "Straight-line fit through the last N + 1 positions; the slope is the velocity." },
          { name: "Least-squares quadratic (quad-3)", how: "Quadratic fit through the last four positions; the velocity is its slope at the release frame.", shipped: true },
        ],
      },
      {
        axis: "Locomotion",
        options: [
          { name: "Teleport", how: "Arc and jump, no artificial motion. The default.", shipped: true },
          { name: "Smooth", how: "Continuous stick movement and turning." },
          { name: "Smooth + vignette", how: "Darkens the periphery while moving." },
          { name: "Smooth + vignette + snap turns", how: "Vignette while moving and turns in fixed steps. Shipped as the comfort option.", shipped: true },
        ],
      },
      {
        axis: "Drawing",
        options: [
          { name: "Plain meshes", how: "One draw call per prop." },
          { name: "InstancedMesh", how: "One draw call per repeated geometry. Used for repeated props.", shipped: true },
          { name: "Merged geometry", how: "Static meshes merged per material. Used for unique scenery.", shipped: true },
        ],
      },
    ],
    system: {
      core: {
        name: "Simulation core",
        path: "src/sim",
        note: "Engine-free and seeded; the game uses the same code",
        modules: [
          { name: "controllerPath", does: "Scripted swings with tracking noise and frame jitter" },
          { name: "ThrowEstimator", does: "Last-frame, mean-N, lsq-N and quad-N" },
          { name: "ballistics", does: "Miss distance at the wall plane" },
          { name: "locomotion", does: "Route comfort proxies with the rig's constants" },
        ],
      },
      runtime: { name: "three.js + cannon-es", does: "WebXR controllers, desktop and touch fallbacks, physics props and trajectory traces" },
      bench: {
        name: "bench/",
        does: "Node for estimators and routes, Playwright for frame timing",
        entries: ["throw.ts", "locomotion.ts", "perf.mjs", "scene.mjs"],
      },
      results: { name: "tools/summarize.mjs", does: "Bootstrap intervals, paired differences, summary.json and SVG figures" },
      shared: "The game releases throws with the same estimator code the benchmark scores, and its locomotion rig uses the benchmark\u2019s constants.",
    },
    verification: {
      file: "tests/*.test.ts (Vitest)",
      tests: [
        "are exact on noise-free linear motion, even with jittered timestamps",
        "noise hurts last-frame more than a 5-frame mean",
        "the analytic release velocity hits the aimed point",
        "tracking ends on the first frame at or after release, within two frame intervals",
        "same seed gives identical throws and routes; different seeds differ",
        "estimates for a fixed seed match a stored digest (catches silent behaviour changes)",
      ],
    },
    reproduce: `npm ci
npx playwright install chromium
npm run typecheck && npm test            # tsc + Vitest
npm run bench:throw                      # node bench/throw.ts --seeds 1,2,3,101,102,103 --throws 500 --out results/raw
npm run bench:loco                       # node bench/locomotion.ts --seeds 1,2,3,101,102,103 --out results/raw
npm run build && npm run bench:perf      # node bench/perf.mjs --seeds 1,2,3,101,102,103 --frames 300 --out results/raw
npm run build && npm run bench:scene     # the shipped scene, scripted round, 600 frames per seed
npm run summarize                        # results/summary.json, tables.md, *.svg`,
    stack: ["TypeScript", "three.js", "WebXR", "cannon-es", "Vitest", "Playwright"],
    leadHeadline: 0,
  },
  {
    slug: "procgen-balance-sim",
    title: "Dungeon generators and a tuned difficulty curve",
    short: "Procgen and balance",
    question: "Which generator, and which difficulty knobs hold up on seeds the tuning never saw?",
    problem: [
      "Three dungeon generators (BSP rooms, raw cellular automata and tiled wave function collapse) each build a thousand maps, which are scored for connectivity, dead ends, path length and generation time.",
      "Difficulty is tuned on the game itself: the rules engine is also the headless simulator, so a scripted bot plays complete runs of the real game in worker threads while a grid search moves the enemy health and damage multipliers toward a target curve. The result is then confirmed on held-out seeds.",
    ],
    requirements: [
      "The median run reaches floor 5.",
      "The win rate lands between 15% and 25%.",
      "Tuning uses run seeds 0–9,999; the check uses 100,000–109,999.",
    ],
    optionGroups: [
      {
        axis: "Generator",
        options: [
          { name: "BSP rooms", how: "Recursive splits into rooms joined by corridors.", shipped: true },
          { name: "Cellular automata (raw)", how: "Noise smoothed into caves, with no connectivity repair." },
          { name: "WFC, tiled", how: "Socket-matched tiles; restarts on a contradiction instead of backtracking." },
        ],
      },
      {
        axis: "Balance knobs",
        options: [
          { name: "Health × damage multipliers", how: "Coarse grid, then refinement, then a confirmation pass.", shipped: true },
          { name: "Third knob: floor growth", how: "Added only if two knobs cannot meet both targets." },
        ],
      },
    ],
    system: {
      core: {
        name: "Rules engine",
        path: "src/game",
        note: "No DOM; act(state, intent) returns events",
        modules: [
          { name: "Generators", does: "BSP, cellular automata and WFC in src/gen" },
          { name: "engine.ts", does: "Turns, combat, boons, floors" },
          { name: "Shadowcast FOV", does: "What the player and the bot can see" },
          { name: "bot.ts", does: "Scripted player used for balancing" },
        ],
      },
      runtime: { name: "Depths app", does: "Canvas renderer, UI and audio over the same engine" },
      bench: {
        name: "bench/",
        does: "Generators over a thousand seeds; combat in a pool of worker threads",
        entries: ["gen.ts", "combat.ts --stage tune", "combat.ts --stage heldout"],
      },
      results: { name: "tools/summarize.mjs", does: "Bootstrap intervals, target check, summary.json and SVG figures" },
      shared: "The balancing bot plays the same rules engine the game runs; the app only draws it and collects input.",
    },
    verification: {
      file: "tests/*.test.ts (Vitest)",
      tests: [
        "is deterministic: same seed + same intents -> same state hash",
        "BSP is always fully connected (seeds 1-300)",
        "raw cellular automata leaves disconnected islands on some seeds (no repair)",
        "every adjacent tile pair matches sockets, and the border shows walls",
        "adds the third knob only when two knobs cannot meet the targets",
        "200 bot runs at the shipped knobs match the measured rules exactly",
      ],
    },
    reproduce: `npm ci
npm run typecheck && npm test            # includes the balance snapshot
node bench/gen.ts --seeds 1-1000 --gens bsp,ca --out results/raw
node bench/gen.ts --seeds 1-1000 --gens wfc --out results/raw
node bench/combat.ts --stage tune --out results/raw      # real rules + bot, worker-thread pool
node bench/combat.ts --stage heldout --out results/raw   # 10,000 runs per config on seeds 100,000-109,999
node tools/summarize.mjs                                 # results/summary.json, tables.md, *.svg`,
    stack: ["TypeScript", "Canvas", "worker_threads", "Vitest", "Playwright"],
    leadHeadline: 0,
  },
];

export const studyBySlug = (slug: string) => STUDIES.find((s) => s.slug === slug);

export const SITE = {
  title: "Game systems, measured",
  description:
    "Game-engineering case studies with seeded benchmarks: crowd navigation, platformer feel and determinism, WebXR interaction, procedural generation and balance. Every number comes from a committed result file, and each study ships as a playable game.",
  lede: "I’m a game developer with a Unity AR/VR background, now doing an M.Tech. These four studies each take one engineering question from a real game, measure the options on seeded runs, and ship the winner in a game you can play here.",
  footer: "Built with Claude Code assistance.",
};
