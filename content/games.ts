// All non-numeric copy for the site lives here. Numbers never do: every figure on the
// site is rendered from data/<slug>.json (copied from each repo's results/summary.json).
// Final copy for all four games (from each repo's site-copy.md).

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

export type Feature = string | { title: string; text: string };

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
  features: Feature[];
  /** Optional sectors/modes list with its own heading. */
  modes?: { title: string; items: { name: string; text: string }[] };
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
    pitch: "Slam the shutters, drop a barricade, and watch the whole horde bend into your guns.",
    genre: "Real-time gate defense",
    engine: "Phaser",
    tech: ["Phaser", "TypeScript", "Flow fields"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#3cd3f5", accent2: "#f5b82e", deep: "#0b1520", ink: "#e8f6fb" },
    about: [
      "Shutter Siege is a real-time gate-defense game. Hordes stream toward your reactor core through shuttered doorways, and every wall you build or door you slam re-routes the entire crowd live. The crowd is steered by an incrementally repaired flow field, the navigation approach that won this project\u2019s seeded benchmarks.",
    ],
    features: [
      {
        title: "Bend the crowd",
        text: "Turrets and barricades are solid. While you aim, a live \u201cwhat if\u201d preview shows the routes the horde will take before you commit.",
      },
      {
        title: "Shutters as a weapon",
        text: "Slam a doorway to divert the flood. Hold it too long and it overheats and bursts open.",
      },
      {
        title: "Gatling, Mortar and Tesla turrets",
        text: "Rapid focused fire, arcing splash shells, and chain lightning that slows crowds. Upgrade them or sell them as the fight shifts.",
      },
      {
        title: "Enemies with personalities",
        text: "Quick Runners, tough Grunts, clouds of Swarmers, and Brutes that ignore your barricades and smash straight through them.",
      },
      { title: "Tactical scan", text: "Hold Shift to see the flow field and the routes the crowd is about to take." },
      {
        title: "Built to replay",
        text: "Star ratings, sectors unlocked with stars, local achievements, and an Endless mode with a daily seed and a local leaderboard.",
      },
    ],
    modes: {
      title: "Sectors and modes",
      items: [
        { name: "Twin Gates", text: "The tutorial sector. Learn turrets, then barricades, then shutters, before the heavier turrets unlock." },
        { name: "The Gauntlet", text: "An outer wall and an inner wall. Hold the outer gates, then the last door." },
        { name: "Crossfire", text: "The horde splits across several doors. Close a door and the others flood." },
        {
          name: "Endless",
          text: "Twin Gates with no final wave. Waves keep growing; chase your best run on the local leaderboard, or take on the daily seed.",
        },
        { name: "Attract mode", text: "A scripted defender plays the game on its own." },
      ],
    },
    controls: [
      {
        device: "Keyboard and mouse",
        bindings: [
          { input: "Number keys", action: "Choose Gatling, Mortar, Tesla or Barricade, then click to place" },
          { input: "R or right-click", action: "Rotate a barricade" },
          { input: "Q, W, E or click a doorway", action: "Slam or open that shutter" },
          { input: "Click a turret, then U / X", action: "Upgrade or sell it" },
          { input: "Hold Shift", action: "Tactical scan" },
          { input: "Space", action: "Call the next wave early for bonus scrap" },
          { input: "T", action: "Toggle fast-forward" },
          { input: "Esc or P", action: "Pause (the game also pauses when the tab loses focus)" },
          { input: "`", action: "Engineering overlay with flow-field arrows and live navigation cost" },
          { input: "M", action: "Mute" },
        ],
      },
      {
        device: "Touch",
        bindings: [
          { input: "Tap a build card, then the board", action: "Preview; tap the same spot again to build" },
          { input: "Tap a doorway", action: "Slam or open its shutter" },
          { input: "Sidebar buttons", action: "Speed, scan and rotate" },
        ],
      },
    ],
    credits: [
      {
        what: "Art",
        source: "Procedural sprites, tiles and effects drawn in code while the game loads. No external images.",
        licence: "Original",
      },
      {
        what: "Audio",
        source: "Sound effects and adaptive music synthesized at runtime with the Web Audio API. No samples.",
        licence: "Original",
      },
      { what: "Engine", source: "Phaser, with TypeScript and Vite", licence: "MIT" },
    ],
    playNote: "Runs in the page. Keyboard and mouse recommended.",
    underTheHood:
      "Every enemy follows one shared flow field. When a door slams or a barricade lands, only the changed region of the field is repaired instead of rebuilding the whole map, which is what keeps a big crowd re-routing inside the frame budget.",
    question: "A*, a flow field or a hybrid when the doors keep moving?",
  },
  {
    slug: "godot-platformer-feel",
    name: "Coyote Time",
    pitch: "A tiny precision platformer where every jump is forgiving by exactly as much as the data says it should be.",
    genre: "Precision platformer",
    engine: "Godot 4",
    tech: ["Godot 4", "GDScript", "WebAssembly"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#7be38f", accent2: "#f4b33e", deep: "#0f1f1a", ink: "#effbf1" },
    about: [
      "Guide a small astronaut across a sunny meadow and a scorching desert, one tight level at a time. Each level teaches a single idea (springs, cracked blocks, lifts, saws) and then tests it, with medal times to chase and a ghost of your best run to race. Clear the finale and a full-game speedrun mode unlocks, with splits and a personal best.",
    ],
    features: [
      "Two hand-built worlds on an illustrated overworld map, unlocked as you go, with medal and gem badges on every level.",
      "Springs, crumbling blocks, moving platforms and lifts, spikes and saws, checkpoints and collectible gems.",
      "Race the ghost of your best run, replayed tick for tick by the deterministic simulation.",
      "Gold, silver and bronze medals derived from a solver\u2019s run, plus a speedrun mode with splits.",
      "Coyote time and jump buffer tuned by seeded benchmarks, with a fixed-step game loop that plays identically at any frame rate.",
      "Engineering overlay (F1): live coyote and buffer timers, sim tick, frame-time sparkline and state hash.",
    ],
    controls: [
      {
        device: "Keyboard",
        bindings: [
          { input: "Arrows or A / D", action: "Move" },
          { input: "Space, Z, W or Up", action: "Jump (hold for higher)" },
          { input: "R", action: "Restart" },
          { input: "Esc or P", action: "Pause" },
          { input: "G", action: "Ghost" },
          { input: "F1", action: "Engineering overlay" },
          { input: "M", action: "Mute" },
          { input: "F11", action: "Fullscreen" },
        ],
      },
      {
        device: "Gamepad",
        bindings: [
          { input: "D-pad or left stick", action: "Move" },
          { input: "A", action: "Jump" },
          { input: "Y", action: "Restart" },
          { input: "Start", action: "Pause" },
          { input: "Back", action: "Engineering overlay" },
        ],
      },
      {
        device: "Touch",
        bindings: [
          { input: "On-screen buttons", action: "Left, right and jump, plus a pause button" },
          { input: "Tap a level on the map", action: "Choose it" },
        ],
      },
    ],
    credits: [
      { what: "Art", source: "\u201cPixel Platformer\u201d by Kenney (kenney.nl), via OpenGameArt", licence: "CC0" },
      { what: "Fonts", source: "\u201cKenney Fonts\u201d by Kenney, via OpenGameArt", licence: "CC0" },
      { what: "Music and sound effects", source: "Synthesized in code for this project", licence: "Original" },
      { what: "Design, levels and code", source: "Built with Godot", licence: "Original" },
    ],
    playNote: "Loads the Godot WebAssembly build when you press play.",
    underTheHood:
      "The character runs on a custom deterministic controller with a fixed timestep, so a recorded input stream always lands in the same final state. That is what makes the ghost possible, and it is checked by hashing the end state of replays at different frame rates.",
    question: "How forgiving should a jump be, and which timestep keeps it exact?",
  },
  {
    slug: "webxr-interaction-lab",
    name: "Knockdown Alley",
    pitch:
      "A neon carnival throwing gallery built for VR first: grab a ball, swing your arm and bring the whole pyramid down. It also plays on desktop and phones.",
    genre: "Arcade throwing gallery",
    engine: "three.js + WebXR",
    tech: ["three.js", "WebXR", "cannon-es"],
    platforms: ["Desktop", "Touch", "VR"],
    palette: { accent: "#ff4fb0", accent2: "#2ed6d0", deep: "#160b1c", ink: "#fdeefa" },
    about: [
      "Knockdown Alley is a late-night arcade hall of striped booths, string lights and a wall of plush prizes. You have one round to topple cans, smash bottles, flip ducks on moving rails and ring the bonus bell, and every hit in a row pushes your combo multiplier higher. Under the hood, the throw feel, the comfort defaults and the render budget each come from the project\u2019s own seeded benchmarks.",
    ],
    features: [
      {
        title: "Real physics throwing",
        text: "Grab a ball from the tray and throw with your arm in VR, a mouse flick on desktop or a swipe on a phone.",
      },
      {
        title: "Three stations plus a bonus bell",
        text: "Can Pyramid, Bottle Smash and Duck Gallery, with a bell hung above the prize wall.",
      },
      {
        title: "Combos and juice",
        text: "A climbing multiplier, one pop-up per throw that counts up everything you knocked over, hit-stop, sparks, shattering glass and a swinging bell.",
      },
      {
        title: "Comfort-first VR",
        text: "Teleport by default, snap turning, an optional vignette for smooth movement, an in-headset menu driven by your controller\u2019s pointer, and haptics.",
      },
      {
        title: "Replay value",
        text: "Two modes, a local top-ten table per mode with initials, and achievements to chase.",
      },
      {
        title: "All original",
        text: "Procedural art and live-synthesized audio, from the synthwave loop to the rubber-duck quack.",
      },
    ],
    modes: {
      title: "Modes",
      items: [
        {
          name: "Classic",
          text: "A fixed-length round across all three stations, with up to three stars and a prize at the end.",
        },
        {
          name: "Rush",
          text: "A short clock that every hit extends. One station is HOT and pays double, and the hot spot keeps moving, so keep the clock alive.",
        },
        { name: "Tutorial", text: "A guided first run covering grab, throw, hit and changing station." },
      ],
    },
    controls: [
      {
        device: "Desktop",
        bindings: [
          { input: "Move the mouse", action: "Look" },
          { input: "Hold the left button", action: "Pick up a ball" },
          { input: "Flick up and let go", action: "Throw" },
          { input: "1 / 2 / 3 or Q / E", action: "Switch station" },
          { input: "Esc", action: "Pause" },
          { input: "M", action: "Mute" },
          { input: "F1", action: "Engineering overlay" },
        ],
      },
      {
        device: "Touch",
        bindings: [
          { input: "Drag", action: "Look" },
          { input: "Touch the lower screen", action: "Take a ball" },
          { input: "Swipe up and lift", action: "Throw" },
          { input: "On-screen buttons", action: "Switch station and pause" },
        ],
      },
      {
        device: "VR",
        bindings: [
          { input: "Grip or trigger near the tray", action: "Grab (or point at a ball)" },
          { input: "Swing and let go", action: "Throw" },
          { input: "Left stick", action: "Teleport" },
          { input: "Right stick", action: "Snap turn" },
        ],
      },
      {
        device: "Gamepad",
        bindings: [
          { input: "Right stick", action: "Look" },
          { input: "Hold right trigger", action: "Take a ball and charge the power" },
          { input: "Release", action: "Throw" },
          { input: "LB / RB", action: "Switch station" },
          { input: "Start", action: "Pause" },
        ],
      },
    ],
    credits: [
      {
        what: "Design, code and art",
        source: "Original to this project; every model and texture is procedural",
        licence: "Original",
      },
      { what: "Audio", source: "Every sound is synthesized live with the Web Audio API", licence: "Original" },
      { what: "Libraries", source: "three.js, cannon-es and Vite", licence: "MIT" },
    ],
    playNote: "Runs in the page. Enter VR needs a WebXR headset and browser.",
    underTheHood:
      "A throw is only as good as the velocity estimate taken from noisy controller samples. Several estimators were compared on seeded swings, and the props are drawn with the strategy that kept the scene inside a headset frame budget.",
    question: "Which throw estimator, which locomotion, which draw strategy?",
  },
  {
    slug: "procgen-balance-sim",
    name: "Depths",
    pitch:
      "A torch-lit, turn-based roguelike: descend through seeded dungeon floors, dodge telegraphed arrows, and face the Lich at the bottom.",
    genre: "Turn-based roguelike",
    engine: "TypeScript + Canvas",
    tech: ["TypeScript", "Procedural generation", "Simulation"],
    platforms: ["Desktop", "Touch"],
    palette: { accent: "#f2b544", accent2: "#e2683a", deep: "#130f0c", ink: "#fbf1e0" },
    about: [
      "Depths is a classic bump-to-attack roguelike for the browser. Every move is a turn, so each step through the dark counts. Its rules engine also powers a headless balance lab: a scripted bot plays thousands of full games so the difficulty is measured rather than guessed.",
    ],
    features: [
      "Seeded BSP dungeons with shadowcasting sight, a flickering torch light, wall torches and remembered tiles in cool shadow.",
      "Enemies that each fight differently: chasers, erratic bats, archers that aim before they fire, ambushing spiders, slow slimes, mimics in chests, and a Lich who summons the dead and enrages in its arena.",
      "A boon choice on every staircase, plus loot that equips itself the moment it beats your gear: potions, scrolls, weapons and shields.",
      "Juice everywhere: hit-stop, knockback, damage numbers, particles, screen shake, procedural music that changes as you go deeper, and sound effects for every action.",
      "Replay value: daily and custom seeds, a shareable seed, a local hall of fame, achievements, run history and a bestiary that fills in as you meet new creatures.",
      "An engineering overlay that shows live map metrics, enemy AI labels, the start-to-stairs path and the balance target the bot was tuned to.",
    ],
    modes: {
      title: "Modes",
      items: [
        { name: "Run", text: "A fresh random seed from the top of the dungeon down to the Lich." },
        { name: "Daily", text: "Everyone gets the same dungeon today; compare your score." },
        {
          name: "Tutorial",
          text: "A short guided floor that teaches moving, fighting, potions, dodging aimed shots, chests, stairs and boons.",
        },
      ],
    },
    controls: [
      {
        device: "Keyboard",
        bindings: [
          { input: "Arrows, WASD or hjkl", action: "Move; walk into an enemy to attack or into a chest to open it" },
          { input: "Space, Enter or >", action: "Take the stairs" },
          { input: ". or Z", action: "Wait a turn" },
          { input: "O or X", action: "Auto-explore" },
          { input: "1\u20139", action: "Use items from your pack" },
          { input: "Esc or P", action: "Pause" },
          { input: "M", action: "Mute" },
          { input: "`", action: "Engineering overlay" },
          { input: "Arrows and Enter", action: "Navigate menus" },
        ],
      },
      {
        device: "Mouse and touch",
        bindings: [
          { input: "Click or tap a tile", action: "Walk there; walking stops when a threat appears" },
          { input: "Tap yourself", action: "Wait, or descend when you stand on the stairs" },
          { input: "Swipe", action: "Take a step" },
          { input: "Tap the hotbar", action: "Use an item" },
          { input: "Hover or long-press an enemy", action: "See its health and what it is about to do" },
        ],
      },
      {
        device: "Gamepad",
        bindings: [
          { input: "D-pad or left stick", action: "Move" },
          { input: "A", action: "Take the stairs" },
          { input: "X", action: "Wait" },
          { input: "Y", action: "Drink a potion" },
          { input: "Start", action: "Pause" },
        ],
      },
    ],
    credits: [
      { what: "Art", source: "Tiny Dungeon by Kenney", licence: "CC0", url: "https://opengameart.org/content/tiny-dungeon" },
      {
        what: "Sound effects",
        source: "50 RPG Sound Effects by Kenney",
        licence: "CC0",
        url: "https://opengameart.org/content/50-rpg-sound-effects",
      },
      {
        what: "Interface sounds",
        source: "Interface Sounds by Kenney",
        licence: "CC0",
        url: "https://opengameart.org/content/interface-sounds",
      },
      {
        what: "Music and ambience",
        source: "Music, the ambient bed and several sound effects, synthesized in the browser at runtime",
        licence: "Original",
      },
    ],
    playNote: "Runs in the page. Keyboard, gamepad or touch.",
    underTheHood:
      "The game\u2019s rules engine is also the headless simulator. A scripted bot plays thousands of seeded runs on the real rules, the difficulty knobs are tuned against a target curve, and the result is confirmed on held-out seeds.",
    question: "Which generator, and what difficulty curve holds across held-out runs?",
  },
];

export const gameBySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
