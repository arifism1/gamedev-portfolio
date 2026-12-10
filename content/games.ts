// All non-numeric copy for the site lives here. Numbers never do: every figure on the
// site is rendered from data/<slug>.json (copied from each repo's results/summary.json).
// DRAFT copy (written from the v2 briefs); final copy replaces it.

export type Platform = "Desktop" | "Touch" | "VR";

export interface ControlGroup {
  device: string; // "Keyboard and mouse", "Touch", "Gamepad", "VR controllers"
  bindings: { input: string; action: string }[];
}

export interface Credit {
  what: string; // what the asset is used for
  source: string; // pack or author
  licence: string;
  url?: string;
}

export interface GameContent {
  /** Repo and folder name; also the URL segment /games/<slug>/ and /play/<slug>/. */
  slug: string;
  name: string;
  /** One-line pitch for cards and meta descriptions. */
  pitch: string;
  genre: string;
  engine: string;
  tech: string[];
  platforms: Platform[];
  /** The game's own colours; the card and page take these on. */
  palette: { accent: string; accent2: string; deep: string; ink: string };
  /** One or two short paragraphs for the game page. */
  about: string[];
  features: string[];
  controls: ControlGroup[];
  credits: Credit[];
  /** What the embed needs to know before it loads (shown under the play button). */
  playNote: string;
  /** The engineering story in plain words; the numbers below it come from the JSON. */
  underTheHood: string;
  /** Benchmark question, shown above the stats. */
  question: string;
}

export const SITE = {
  title: "Games, built on measured systems",
  description:
    "Browser games by a game developer with a Unity AR/VR background: a gate-defense game, a precision platformer, a WebXR throwing gallery and a roguelike, each built on systems chosen by seeded benchmarks.",
  heroTitle: "Play the games. Then look under the hood.",
  heroLede:
    "I’m a game developer with a Unity AR/VR background, now doing an M.Tech. Every game here runs in your browser, and each one is built on a system whose design choices were settled by seeded benchmarks, not by feel.",
  method: [
    {
      title: "Seeded benchmarks",
      text: "Every run takes a seed, so any number on this site can be reproduced exactly from the repository.",
    },
    {
      title: "95% bootstrap CIs",
      text: "Results are a mean with a bootstrap confidence interval across seeds, never one lucky run.",
    },
    {
      title: "Held-out seeds",
      text: "Options are tuned on one set of seeds and confirmed on seeds that tuning never touched.",
    },
    {
      title: "Decisions earned by measurement",
      text: "A design choice ships when the numbers back it, and the evidence is written down next to it.",
    },
  ],
  footer: "Built with Claude Code assistance.",
};

export const GAMES: GameContent[] = [
  {
    slug: "crowd-nav-doors",
    name: "Shutter Siege",
    pitch: "Hold the doors, bend the crowd, save the core.",
    genre: "Real-time gate defense",
    engine: "Phaser",
    tech: ["Phaser", "TypeScript", "Flow fields"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#3cd3f5", accent2: "#f5b82e", deep: "#0b1520", ink: "#e8f6fb" },
    about: [
      "Waves pour through shuttered doorways toward your reactor core. Slam the doors, build turrets and drop barricades, and watch the whole crowd re-route around you in real time.",
      "You can never fully seal the path, so every wall you place is a bet on where the crowd will go next.",
    ],
    features: [
      "Shutters you slam and hold, powered by energy that recharges and overheats",
      "Turrets that auto-fire, paid for with scrap from kills",
      "Barricades that reshape the route of every enemy on the map at once",
      "Runners, grunts, brutes that smash barricades, swarms and a boss wave",
      "An engineering overlay that shows the live flow field and path costs",
    ],
    controls: [
      {
        device: "Keyboard and mouse",
        bindings: [
          { input: "Q / E", action: "Slam or release door A / door B" },
          { input: "1 / 2", action: "Pick turret or barricade" },
          { input: "Click", action: "Place the selected build" },
          { input: "R", action: "Rotate a barricade" },
          { input: "Esc / P", action: "Pause" },
          { input: "F1 or `", action: "Engineering overlay" },
          { input: "M", action: "Mute" },
        ],
      },
      {
        device: "Touch",
        bindings: [{ input: "Tap", action: "Place the selected build" }],
      },
    ],
    credits: [
      { what: "Art", source: "Drawn in code for this game", licence: "Original" },
      { what: "Audio", source: "Synthesized in code for this game", licence: "Original" },
    ],
    playNote: "Runs in the page. Keyboard and mouse recommended.",
    underTheHood:
      "Every enemy follows one shared flow field. When a door slams or a barricade lands, only the changed region of the field is repaired instead of rebuilding the whole map, which is what keeps a big crowd re-routing inside the frame budget.",
    question: "A*, a flow field or a hybrid when the doors keep moving?",
  },
  {
    slug: "godot-platformer-feel",
    name: "Coyote Time",
    pitch: "A tiny precision platformer where every jump is forgiving in exactly the right way.",
    genre: "Precision platformer",
    engine: "Godot 4",
    tech: ["Godot 4", "GDScript", "WebAssembly"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#7be38f", accent2: "#f4b33e", deep: "#0f1f1a", ink: "#effbf1" },
    about: [
      "Run, jump and chase medal times through two worlds of short, sharp levels. Each level teaches one idea, then tests it.",
      "Your best run comes back as a ghost to race, replayed frame for frame from your recorded inputs.",
    ],
    features: [
      "Gold, silver and bronze medal times on every level",
      "A ghost of your best run, powered by deterministic replay",
      "Gems, checkpoints, spikes, saws, springs, moving and crumbling platforms",
      "Coyote time and jump buffering tuned by measurement, not by feel",
      "Gamepad support and on-screen touch buttons",
    ],
    controls: [
      {
        device: "Keyboard",
        bindings: [
          { input: "Arrows / A D", action: "Run" },
          { input: "Space", action: "Jump (hold for higher)" },
          { input: "Enter", action: "Start" },
          { input: "Esc", action: "Pause" },
          { input: "M", action: "Mute" },
        ],
      },
      {
        device: "Gamepad",
        bindings: [
          { input: "Stick / D-pad", action: "Run" },
          { input: "A", action: "Jump" },
        ],
      },
      {
        device: "Touch",
        bindings: [{ input: "On-screen buttons", action: "Run and jump" }],
      },
    ],
    credits: [
      { what: "Tiles and characters", source: "Kenney, Pixel Platformer", licence: "CC0", url: "https://kenney.nl/assets/pixel-platformer" },
      { what: "Fonts", source: "Kenney Fonts", licence: "CC0", url: "https://kenney.nl/assets/kenney-fonts" },
    ],
    playNote: "Loads the Godot WebAssembly build when you press play.",
    underTheHood:
      "The character runs on a custom deterministic controller with a fixed timestep, so a recorded input stream always lands in the same final state. That is what makes the ghost possible, and it is checked by hashing the end state of replays at different frame rates.",
    question: "How forgiving should a jump be, and which timestep keeps it exact?",
  },
  {
    slug: "webxr-interaction-lab",
    name: "Knockdown Alley",
    pitch: "A neon arcade throwing gallery: VR first, and just as good with a mouse or a thumb.",
    genre: "Arcade throwing gallery",
    engine: "three.js + WebXR",
    tech: ["three.js", "WebXR", "cannon-es"],
    platforms: ["Desktop", "Touch", "VR"],
    palette: { accent: "#ff4fb0", accent2: "#2ed6d0", deep: "#160b1c", ink: "#fdeefa" },
    about: [
      "Timed rounds at a neon carnival stall: topple cans, smash bottles, hit moving ducks and ring the far bell for a bonus. Keep a streak going to build your combo.",
      "In a headset you grab and throw for real. On desktop, flick the mouse; on a phone, swipe.",
    ],
    features: [
      "Physics toppling, hit particles and spatial audio",
      "Combo multiplier, star ratings and local best scores",
      "Teleport between stations in VR, with comfort defaults that were measured",
      "Throw velocity from a measured estimator, so throws go where you meant",
      "A scene that stays inside a standalone headset's frame budget",
    ],
    controls: [
      {
        device: "VR controllers",
        bindings: [
          { input: "Grip", action: "Grab" },
          { input: "Release grip", action: "Throw" },
          { input: "Thumbstick", action: "Teleport" },
        ],
      },
      {
        device: "Mouse",
        bindings: [
          { input: "Hold click", action: "Grab" },
          { input: "Flick and release", action: "Throw" },
          { input: "Esc", action: "Pause" },
        ],
      },
      {
        device: "Touch",
        bindings: [{ input: "Swipe", action: "Throw" }],
      },
    ],
    credits: [
      { what: "Art", source: "Built procedurally in three.js for this game", licence: "Original" },
      { what: "Audio", source: "Synthesized in code for this game", licence: "Original" },
    ],
    playNote: "Runs in the page. Enter VR needs a WebXR headset and browser.",
    underTheHood:
      "A throw is only as good as the velocity estimate taken from noisy controller samples. Several estimators were compared on seeded swings, and the props are drawn with the strategy that kept the scene inside a headset frame budget.",
    question: "Which throw estimator, which locomotion, which draw strategy?",
  },
  {
    slug: "procgen-balance-sim",
    name: "Depths",
    pitch: "Down through the dungeon to the Lich. No second chances.",
    genre: "Turn-based roguelike",
    engine: "TypeScript + Canvas",
    tech: ["TypeScript", "Procedural generation", "Simulation"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#f2b544", accent2: "#e2683a", deep: "#130f0c", ink: "#fbf1e0" },
    about: [
      "Descend through procedurally generated BSP dungeons, collect boons and gear, and face the Lich at the bottom. Every run is a seed you can share.",
      "The balance was tuned by letting a bot play the real game rules thousands of times, then checking the result on seeds it never saw.",
    ],
    features: [
      "BSP dungeons with field of view, fog and a minimap",
      "Chasers, ranged casters, ambushers and a Lich boss",
      "Potions, weapons, armour, scrolls and boons",
      "Daily seed, custom seeds and run history",
      "Keyboard, gamepad and touch controls",
    ],
    controls: [
      {
        device: "Keyboard",
        bindings: [
          { input: "Arrows / WASD", action: "Move or attack" },
          { input: "Number keys", action: "Use an item" },
          { input: "Enter", action: "Confirm" },
          { input: "Esc", action: "Menu" },
          { input: "F1", action: "Engineering overlay" },
        ],
      },
      {
        device: "Touch",
        bindings: [{ input: "Tap or swipe", action: "Move or attack" }],
      },
    ],
    credits: [
      { what: "Tiles and characters", source: "Kenney, Tiny Dungeon", licence: "CC0", url: "https://kenney.nl/assets/tiny-dungeon" },
      { what: "Sound effects", source: "Kenney, RPG Audio and Interface Sounds", licence: "CC0", url: "https://kenney.nl/assets/rpg-audio" },
    ],
    playNote: "Runs in the page. Keyboard, gamepad or touch.",
    underTheHood:
      "The game's rules engine is also the headless simulator. A scripted bot plays thousands of seeded runs on the real rules, the difficulty knobs are tuned against a target curve, and the result is confirmed on held-out seeds.",
    question: "Which generator, and what difficulty curve holds across held-out runs?",
  },
];

export const gameBySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
