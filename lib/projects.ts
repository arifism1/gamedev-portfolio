import type { ProjectMeta } from "./types";

export const GITHUB_USER = "arifism1";

// Copy only. Every figure on the page comes from data/<slug>.json.
export const PROJECTS: ProjectMeta[] = [
  {
    slug: "crowd-nav-doors",
    title: "Crowd navigation through timed doors",
    tags: ["Phaser", "TypeScript", "A*", "Flow fields"],
    summary:
      "A crowd has to path around door shutters that open and close on a timer, so the navigation graph keeps changing under it. Per-agent A*, a shared flow field and a hybrid of the two run against the same seeded scenarios, and the benchmark decides which one holds up when the doors move.",
    question: "A*, flow field or hybrid when doors keep shutting?",
    accent: "#58a6ff",
    playNote: "Runs the Phaser build inside this page.",
    motif: "doors",
  },
  {
    slug: "godot-platformer-feel",
    title: "Platformer feel, measured",
    tags: ["Godot 4", "GDScript", "WebAssembly"],
    summary:
      "Jump feel usually gets tuned by eye. Here coyote time and jump buffering are measured instead, fixed and variable timesteps are compared side by side, and a deterministic replay checks that the same inputs always reproduce the same run.",
    question: "How forgiving should a jump be, and which timestep keeps it exact?",
    accent: "#f0883e",
    playNote: "Loads the Godot WebAssembly build only when you press play.",
    motif: "jump",
  },
  {
    slug: "webxr-interaction-lab",
    title: "WebXR interaction lab",
    tags: ["three.js", "WebXR", "Vite"],
    summary:
      "Three questions every VR prototype runs into: how to estimate a throw's velocity from noisy controller samples, whether to move players by teleport or smooth locomotion, and how to keep a prop-heavy scene inside the frame budget. Each one is answered with seeded measurements rather than feel.",
    question: "Which throw estimator, which locomotion, which draw strategy?",
    accent: "#3fb950",
    playNote: "Runs the three.js build inside this page.",
    motif: "throw",
  },
  {
    slug: "procgen-balance-sim",
    title: "Procedural dungeons and combat balance",
    tags: ["TypeScript", "Procedural generation", "Simulation"],
    summary:
      "BSP rooms, cellular automata and wave function collapse generate dungeons from the same seeds and are compared on the layouts they produce. Combat is then balanced by simulating thousands of seeded runs instead of playtesting a handful.",
    question: "Which generator, and what difficulty curve holds across held-out runs?",
    accent: "#f778ba",
    playNote: "Runs the dungeon generator inside this page.",
    motif: "dungeon",
  },
];

export const repoUrl = (slug: string) => `https://github.com/${GITHUB_USER}/${slug}`;
