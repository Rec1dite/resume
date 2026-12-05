import type { ProjectData } from "../lib/Main/ProjectModal.svelte";
import blix_screenshot1 from "../content/projects/blix/screenshot1.png";
import ceevee_blenderScene from "../content/projects/ceevee/blenderScene.png";
import hashed_thumb from "../content/projects/hashed/thumb.png";
import hashed_concept from "../content/projects/hashed/concept.jpg";
import artSurvival_thumb from "../content/projects/artSurvival/thumb.png";
import artSurvival_conceptFpv from "../content/projects/artSurvival/concept_fpv.jpg";
import artSurvival_conceptItems1 from "../content/projects/artSurvival/concept_items1.jpg";
import artSurvival_conceptItems2 from "../content/projects/artSurvival/concept_items2.jpg";
import artSurvival_conceptPoster from "../content/projects/artSurvival/concept_poster.jpg";
import splinter_thumb from "../content/projects/splinter/thumb.jpg";
import legoGameBuilder_bricks from "../content/projects/legoGameBuilder/bricks.png";
import legoGameBuilder_goose from "../content/projects/legoGameBuilder/goose.png";
import legoGameBuilder_house from "../content/projects/legoGameBuilder/house.png";
import legoGameBuilder_rocket from "../content/projects/legoGameBuilder/rocket.png";
import legoGameBuilder_soccer from "../content/projects/legoGameBuilder/soccer.png";
import rudasa_thumb from "../content/projects/rudasa/thumb.png";
import rudasa_contactPage from "../content/projects/rudasa/contactPage.png";
import processing_thumb from "../content/projects/processing/thumb.png";
import delirium_thumb from "../content/projects/delirium/thumb.png";
import spellingBee_thumb from "../content/projects/spellingBee/thumb.png";
import delirium_screenshot1 from "../content/projects/delirium/screenshot1.jpg";
import delirium_screenshot2 from "../content/projects/delirium/screenshot2.jpg";
import delirium_screenshot3 from "../content/projects/delirium/screenshot3.jpg";
import cobwebs_thumb from "../content/projects/cobwebs/thumb.png";
import itburnswheniedge_thumb from "../content/projects/itburnswheniedge/thumb.png";
import annix_usage from "../content/projects/annix/usage.png";
import galaxyWiki_thumb from "../content/projects/galaxyWiki/thumb.png";
import africaAnim_thumb from "../content/projects/africaAnim/thumb.png";
import formFollowsFunctions_thumb from "../content/projects/formFollowsFunctions/thumb.jpg";
import typeShi_thumb from "../content/projects/typeShi/thumb.jpg";
import tickTactics_thumb from "../content/projects/tickTactics/thumb.png";
import tickTactics_gameplay1 from "../content/projects/tickTactics/gameplay1.jpg";
import tickTactics_gameplay2 from "../content/projects/tickTactics/gameplay2.jpg";
import tickTactics_gameplay3 from "../content/projects/tickTactics/gameplay3.jpg";
import tickTactics_gameplay4 from "../content/projects/tickTactics/gameplay4.jpg";
import tickTactics_gameplay5 from "../content/projects/tickTactics/gameplay5.jpg";
import denote_thumb from "../content/projects/denote/thumb.png";
import forgking_thumb from "../content/projects/forgking/thumb.png";
import forgking_start from "../content/projects/forgking/start.png";
import forgking_moon from "../content/projects/forgking/moon.png";
import forgking_rocket from "../content/projects/forgking/rocket.png";
import forgking_kil from "../content/projects/forgking/kil.png";
import forgking_heaven from "../content/projects/forgking/heaven.png";

// IMPORTANT: Make sure there are no keys that clash with <section /> id's in the page
//           (e.g. "about", "projects", "skills", "contact")
//           Both systems are linked via #hashes in the URL
export const projects: { [key: string]: ProjectData } = {
  "blix": {
    title: "Blix",
    tags: ["graphics", "tool"],
    priority: 0,
    year: 2023,
    desc: "Blix is an extensible AI-assisted graph editor.\n\nBlix is a cross-platform desktop application designed for power through extensibility. It provides a composable node-based system that establishes a common ground to facilitate collaborative human/AI media editing workflows.\n\nBreaking this down, effectively Blix is a graph-based multimedia editor, allowing the user to compose nodes together to perform non-destructive content editing.\nAll nodes are defined via custom community-built plugins, and thus the potential is effectively limitless as to what Blix is capable of.\nThe application also features an AI assistant which may edit and manipulate the graph when prompted by the user.\n\nThe project went on to win multiple awards from the university.",
    thumbnailImg: blix_screenshot1,
    sources: [
      {
        type: "github",
        url: "https://github.com/BlixEditor/blix",
      },
      {
        type: "website",
        url: "https://the-spanishinquisition.github.io/blix-site",
      },
    ],
    collaborators: [
      { name: "Armand Krynauw", url: "https://github.com/ArmandKrynauw" },
      { name: "Francois Combrinck", url: "https://github.com/CenturionLC" },
      { name: "Jake Mileham", url: "https://github.com/SharkmanZA" },
      { name: "Karel Olwage", url: "https://github.com/Klairgo" },
    ],
    showcase: [
      {
        caption:
          "Demo of Blix editor: Querying the AI, Reactive graph updates, Image editing",
        yt: "7y2TohRtZDU",
      },
      { caption: "Editor screenshot", img: blix_screenshot1 },
    ],
  },
  "ceevee": {
    title: "CeeVee",
    tags: ["graphics", "3d", "systems"],
    year: 2021,
    desc: "Home-made 3D graphics engine.\n\nCeeVee is a 3D graphics engine written in C++ from the ground-up.\nIts original purpose was to serve as a platform for me to learn the fundamentals of low-level 3D graphics, however for fun I decided to take it a step further and built it into a kind of 'interactive resume'.\n\nFeatures include:\n- Support for Wavefront .obj/.mtl 3D model files\n- Extended custom-made file format for defining object modifiers, useful for stuff like looping animations and pre-defined movement paths\n- WASDQE camera controller\n- Splineable camera controller\n- Depth buffer generation\n- Auto mip-mapping for textures\n- 2D billboard objects\n- Animated textures\n\n As mentioned above I also built a custom Blender plugin to allow me to export my Blender scenes to CeeVee's custom format. All 3D models and textures in the scene were created by me.",
    thumbnailImg: ceevee_blenderScene,
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/CeeVee",
      },
    ],
    showcase: [
      { caption: "Demo vid", yt: "EzvPQZdXQwA" },
      {
        caption:
          "Blender project screenshot working with custom exporter add-on",
        img: ceevee_blenderScene,
      },
    ],
  },
  "hashed": {
    title: "Hashed",
    tags: ["game", "3d", "art"],
    year: 2020,
    priority: 0,
    desc: "My 24-hour matric art exam final\n\nThe concept was for the piece to be a VR experience taking the viewer through a cyber-dystopian Orwellian society, mechanized and devoid of free-will.\n\nAll assets were 3D modelled/textured by me. Made in Unity using the XR Interaction Toolkit with custom scripts for object interaction and scene navigation.",
    thumbnailImg: hashed_thumb,
    showcase: [
      { caption: "Demo playthrough", yt: "IwsaaEb6UEQ" },
      { caption: "Original concept drawing", img: hashed_concept },
    ],
  },
  "splinter": {
    title: "Splinter",
    tags: ["graphics", "systems"],
    year: 2021,
    desc: "2D physics engine designed for simulating ropes and pendulums.\n\nWritten from scratch in C++ using [olcPixelGameEngine](https://github.com/OneLoneCoder/olcPixelGameEngine) for rendering.",
    thumbnailImg: splinter_thumb,
    showcase: [{ caption: "Messing around with Splinter", yt: "q3iFZbSLArM" }],
  },
  "legoGameBuilder": {
    title: "Lego Game Builder",
    tags: ["game", "education"],
    year: 2021,
    desc: "2D Lego-based level creation engine for teaching kids game design and as a creative tool for education.\n\nFeatures:\n- Avatar creator\n- 'Build mode' for designing and building a world\n- 'Play mode' for playing through a world\n- LAN multiplayer",
    thumbnailImg: legoGameBuilder_rocket,
    showcase: [
      { caption: "Playthrough & world showcase", yt: "u7pUdY9Fbjw" },
      { caption: "Brick palette", img: legoGameBuilder_bricks },
      { caption: "Goose pixel art", img: legoGameBuilder_goose },
      { caption: "House build", img: legoGameBuilder_house },
      { caption: "Rocket build", img: legoGameBuilder_rocket },
      { caption: "Soccer stadium build", img: legoGameBuilder_soccer },
    ],
  },
  "processing": {
    title: "Processing3D Crap",
    tags: ["graphics", "3d", "education"],
    year: [2017, 2020],
    desc: "A bunch of random crap I made in high school when I should have been studying.\n\nI was head of the IT task team in matric, so many of these were designed as fun simple projects to help other students learn to code.",
    thumbnailImg: processing_thumb,
    showcase: [
      { caption: "Solar System Tour", yt: "NTAsQrNtzqQ" },
      { caption: "Typing Test", yt: "E2W1VOBjM2Q" },
      { caption: "White Flash", yt: "ux8trh789Tc" },
      { caption: "Minesweeper", yt: "FohO5PsqtsY" },
      { caption: "IsoCubes", yt: "4MArfq8Eg8A" },
      { caption: "Gravity Balls", yt: "7a0dYZFteu0" },
      { caption: "Glitch Text", yt: "d5LzpzI6fWU" },
      { caption: "Electric Arc Generator", yt: "bzcnlC-tsAU" },
      { caption: "Confetti Sprayer", yt: "XbIYrO0B0mc" },
      { caption: "Chrome Dino Game", yt: "7E-hHGppI4A" },
      { caption: "Audio Visualizer", yt: "ZZwh8QxYuWg" },
      { caption: "2D Shooter Controller", yt: "GSRh9-BaoxA" },
      { caption: "Firefly Removal Utility", yt: "TyijSYV4Aks" },
    ],
  },
  "rudasa": {
    title: "RuDASA Website",
    tags: ["web"],
    year: 2022,
    desc: "RuDASA needed to revamp their existing Joomla website and upgrade to a solution that was more cost-effective and easier to edit.\n\nTo meet these demands we built a Next.js web application deployed on Vercel.\n\nI primarily worked on the backend, including building the session and authentication system, as well as the automated mailer bot.",
    thumbnailImg: rudasa_thumb,
    sources: [
      {
        type: "website",
        url: "https://rudasa.org.za",
      },
    ],
    collaborators: [
      { name: "Keelan Matthews", url: "https://github.com/Keelan-Matthews" },
      { name: "Tayla Orsmond", url: "https://github.com/tayla-orsmond" },
    ],
    showcase: [
      { caption: "Login page", img: rudasa_thumb },
      { caption: "Contact page", img: rudasa_contactPage },
    ],
  },
  "artSurvival": {
    title: "ART: Survival",
    tags: ["game", "3d", "art", "graphics"],
    year: 2020,
    priority: 1,
    desc: "This was one of my matric visual art final pieces, designed to be a partially-gamified exploration of VR interactions.\n\nThe primary focus was to allow the player to mess around with a bunch of interesting VR trinkets and weapons in a cyber-classroom environment.\nThe scene was designed to be a parody of the art room environment at my school, where you take the role of the teacher who must fend off angry cyborg art students after you've given them failing grades.\n\nAll assets were 3D modelled/textured by me. Made in Unity using the XR Interaction Toolkit with custom scripts for object interaction and scene navigation.",
    thumbnailImg: artSurvival_thumb,
    showcase: [
      { caption: "Demo playthrough", yt: "KxiY5wFny6s" },
      { caption: "Main boss animations", yt: "KyQCT3VagTc" },
      { caption: "Basic enemy animations", yt: "B1-q8d8WsP4" },
      {
        caption: "First-person view concept sketch",
        img: artSurvival_conceptFpv,
      },
      { caption: "Items concept sketch", img: artSurvival_conceptItems1 },
      { caption: "Items concept sketch", img: artSurvival_conceptItems2 },
      { caption: "Concept poster sketch", img: artSurvival_conceptPoster },
    ],
  },
  "delirium": {
    title: "Delirium",
    tags: ["game", "3d"],
    year: 2021,
    desc: "Infinite runner 3rd-person shooter made in 48 hours for the 2021 GMTK Game Jam.\n\nPlay as a delirious prisoner trying to escape asylum by battling waves of guards as he descends into madness.",
    thumbnailImg: delirium_thumb,
    sources: [
      {
        type: "website",
        url: "https://slightlyaboveaverage.itch.io/delirium",
      },
    ],
    collaborators: [
      { name: "James Lamusse", url: "https://jameslamusse.github.io" },
      {
        name: "Tristan Voulelis",
        url: "https://www.artstation.com/tristanvoulelis",
      },
    ],
    showcase: [
      { caption: "Trailer", yt: "TzEtEfV3SDg" },
      { caption: "Gameplay screenshot 1", img: delirium_screenshot1 },
      { caption: "Gameplay screenshot 2", img: delirium_screenshot2 },
      { caption: "Gameplay screenshot 3", img: delirium_screenshot3 },
    ],
  },
  "spellingBee": {
    title: "Spelling Bee",
    tags: ["game", "education"],
    year: 2020,
    desc: "A simple level-based spelling bee game designed to help kids practice for the Vodacom Spelling Bee.\nThe project was unfortunately scrapped before reaching fruition.",
    thumbnailImg: spellingBee_thumb,
    showcase: [
      { caption: "Pre-alpha gameplay demo", yt: "qIiD1KGHN0w" },
      { caption: "Custom water/island shaders", yt: "0jZkQzmcsNM" },
    ],
  },
  "espr": {
    title: "Espr",
    tags: ["tool", "systems"],
    year: 2023,
    githubRepo: "rec1dite/espr",
    desc: "A simple polybar module to remind you when loadshedding is scheduled.\n\nShould work for most other Linux status bars too.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/espr",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/espr" }],
  },
  "feetpics": {
    title: "FeeTPics",
    tags: ["tool", "systems"],
    year: 2023,
    githubRepo: "rec1dite/FeeTPics",
    desc: "An FTP auto-backupper for your projects.\n\nMonitors your project directory for changes then automatically caches and uploads backups at regular intervals.\nFTP implemented with raw websockets",
    collaborators: [
      { name: "Daniel Radloff", url: "https://github.com/Daniel-Radloff" },
    ],
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/FeeTPics",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/FeeTPics" }],
  },
  "splParser": {
    title: "SPL Parser/Compiler",
    tags: ["tool", "systems", "algorithms"],
    year: 2023,
    githubRepo: "rec1dite/splParser",
    desc: "A top-down recursive-descent parser and compiler for the SPL mock programming language.\n\nCross-compiles to executable BASIC.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/splParser",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/splParser" }],
  },
  "cobwebs": {
    title: "Cobwebs",
    tags: ["web", "graphics"],
    year: 2023,
    thumbnailImg: cobwebs_thumb,
    desc: "A collection of small WebGL projects/experiments.\n\nWritten in raw WebGL.",
    sources: [
      {
        type: "website",
        url: "https://rec1dite.github.io/cobwebs/",
      },
      {
        type: "github",
        url: "https://github.com/rec1dite/cobwebs",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/cobwebs" }],
  },
  "knack": {
    title: "Knack",
    tags: ["algorithms"],
    year: 2023,
    githubRepo: "rec1dite/knack",
    desc: "Solving the knapsack problem with a genetic algorithm and ant colony optimization.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/knack",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/knack" }],
  },
  "itburnswheniedge": {
    title: "itburnswheniedge",
    tags: ["graphics", "algorithms"],
    year: 2024,
    githubRepo: "rec1dite/itburnswheniedge",
    desc: "Edge detection using ArrayFire.",
    thumbnailImg: itburnswheniedge_thumb,
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/itburnswheniedge",
      },
    ],
    showcase: [
      { caption: "Example", img: itburnswheniedge_thumb }
    ],
  },
  "annix": {
    title: "Annix",
    tags: ["tool", "systems"],
    year: 2024,
    githubRepo: "rec1dite/annix",
    desc: "Dead simple package management for your NixOS config.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/annix",
      },
    ],
    showcase: [
      { caption: "Repo", gh: "rec1dite/annix" },
      { caption: "Usage", img: annix_usage }
    ],
  },
  "africaAnim": {
    title: "Africa Anim",
    tags: ["web", "graphics", "art"],
    year: 2024,
    thumbnailImg: africaAnim_thumb,
    githubRepo: "rec1dite/africaAnim",
    desc: "Commissioned procedural animation I made with p5.js.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/africaAnim",
      },
    ],
    showcase: [
      { caption: "Repo", gh: "rec1dite/africaAnim" },
      { caption: "Image", img: africaAnim_thumb }
    ],
  },
  "zapp": {
    title: "Zapp",
    tags: ["tool"],
    year: 2025,
    githubRepo: "NappingWhenWeShouldBeZapping/zapp",
    desc: "A language/framework-agnostic CLI tool to quickly bootstrap your project structure with customisable templates.",
    sources: [
      {
        type: "github",
        url: "https://github.com/NappingWhenWeShouldBeZapping/zapp",
      },
    ],
    showcase: [{ caption: "Repo", gh: "NappingWhenWeShouldBeZapping/zapp" }],
  },
  "galaxyWiki": {
    title: "Galaxy Wiki",
    tags: ["web", "education"],
    year: 2025,
    thumbnailImg: galaxyWiki_thumb,
    githubRepo: "GalaxyWiki/GalaxyWiki",
    desc: "A powerful tool for learning all there is to know about the universe as we know it. Navigate through galaxies and solar systems and discover the other planets we have uncovered. Galaxy Wiki is a collection of information and a demonstration of the organisation of all known celestial bodies.\n\nThe knowledge of the universe is at your fingertips!",
    sources: [
      {
        type: "website",
        url: "https://galaxywiki.github.io/GalaxyWiki",
      },
      {
        type: "github",
        url: "https://github.com/GalaxyWiki/GalaxyWiki",
      },
    ],
    showcase: [
      { caption: "Demo", yt: "qiGcovp_J90" },
      { caption: "Image", img: galaxyWiki_thumb },
      { caption: "Repo", gh: "GalaxyWiki/GalaxyWiki" }
    ],
  },
  "garlicPhone": {
    title: "Garlic Phone",
    tags: ["game", "web"],
    year: 2025,
    githubRepo: "Level-ups/GarlicPhone",
    desc: "Simple clone of Gartic Phone (https://garticphone.com/).",
    sources: [
      {
        type: "github",
        url: "https://github.com/Level-ups/GarlicPhone",
      },
    ],
    showcase: [{ caption: "Repo", gh: "Level-ups/GarlicPhone" }],
  },
  "todger": {
    title: "Todger",
    tags: ["web"],
    year: 2025,
    githubRepo: "TodoGroup5/todger",
    desc: "Collaborative TODO manager for teams & organizations.",
    sources: [
      {
        type: "github",
        url: "https://github.com/TodoGroup5/todger",
      },
    ],
    showcase: [{ caption: "Repo", gh: "TodoGroup5/todger" }],
  },
  "susnet": {
    title: "Susnet",
    tags: ["web"],
    year: 2025,
    githubRepo: "miniconomy2025/susnet",
    desc: "Reddit clone built for the fediverse using ActivityPub.",
    sources: [
      {
        type: "github",
        url: "https://github.com/miniconomy2025/susnet",
      },
    ],
    showcase: [{ caption: "Repo", gh: "miniconomy2025/susnet" }],
  },
  "formFollowsFunctions": {
    title: "Form Follows Functions",
    tags: ["talk", "systems"],
    year: 2025,
    thumbnailImg: formFollowsFunctions_thumb,
    desc: "A whirlwind tour through Linux ricing and customization, exploring declarative functional approaches to crafting a personalized and efficient workflow.",
    sources: [
      { type: "github", url: "https://github.com/rec1dite/dotfiles" },
      { type: "youtube", url: "https://www.youtube.com/watch?v=dViu1mPAtQI" },
    ],
    showcase: [{ caption: "Presentation", yt: "dViu1mPAtQI" }],
  },
  "scuff": {
    title: "Scuff",
    tags: ["web", "tool"],
    year: 2025,
    githubRepo: "rec1dite/scuff",
    desc: "Stupid simple JS/TS frontend framework in ~350 LoC.",
    sources: [
      {
        type: "github",
        url: "https://github.com/rec1dite/scuff",
      },
    ],
    showcase: [{ caption: "Repo", gh: "rec1dite/scuff" }],
  },
  "typeShi": {
    title: "Escape 2026 | Type shi",
    tags: ["talk"],
    year: 2026,
    thumbnailImg: typeShi_thumb,
    desc: "A deep dive into TypeScript's type system and its mathematical foundations, exploring how its more unusual features can be used to build expressive, self-documenting interfaces and push type safety to its logical extreme.",
    sources: [
      { type: "website", url: "https://escconf.com/agenda-details/type-shi-type-theory-metaprogramming-and-typescript-2026" },
      { type: "youtube", url: "https://www.youtube.com/watch?v=bA5ogzvNwyI" },
      { type: "github", url: "https://github.com/rec1dite/type-shi" },
    ],
    showcase: [{ caption: "Presentation", yt: "bA5ogzvNwyI" }],
  },
  "tickTactics": {
    title: "Tick Tactics",
    tags: ["game", "3d"],
    year: 2026,
    thumbnailImg: tickTactics_thumb,
    desc: "Tick Tactics is a fantasy tile-based auto battler where every unit acts once per second. Build your monster army, position your forces, then hit Start and watch your strategy play out tick by tick.",
    collaborators: [
      { name: "Dennis Easterling", url: "https://slightlyaboveavg.itch.io/tick-tactics" },
      { name: "Luke Angelos", url: "https://slightlyaboveavg.itch.io/tick-tactics" },
      { name: "Tristan Voulelis", url: "https://www.artstation.com/tristanvoulelis" },
      { name: "James Lamusse", url: "https://jameslamusse.github.io" },
    ],
    sources: [
      {
        type: "website",
        url: "https://slightlyaboveavg.itch.io/tick-tactics",
      },
    ],
    showcase: [
      { caption: "Demo video", yt: "2uLXPg6A8NY" },
      { caption: "Gameplay", img: tickTactics_gameplay1 },
      { caption: "Gameplay", img: tickTactics_gameplay2 },
      { caption: "Gameplay", img: tickTactics_gameplay3 },
      { caption: "Gameplay", img: tickTactics_gameplay4 },
      { caption: "Gameplay", img: tickTactics_gameplay5 },
    ],
  },
  "denote": {
    title: "Denote",
    tags: ["tool"],
    year: 2026,
    githubRepo: "rec1dite/denote",
    desc: "Run JavaScript & TypeScript like a notebook.\n\n- Denote adds an interactive window to VSCode for JS/TS, backed directly by the Deno built-in Jupyter kernel.\n- Split a file into cells with // %%, run them with a click or a keystroke, and keep state between cells.",
    thumbnailImg: denote_thumb,
    sources: [
      {
        type: "website",
        url: "https://rec1dite.github.io/denote/"
      },
      {
        type: "github",
        url: "https://github.com/rec1dite/denote",
      },
    ],
    showcase: [
      { caption: "Demo", yt: "A_vYEXaOWhM" },
      { caption: "Repo", gh: "rec1dite/denote" }
    ],
  },
  "forgking": {
    title: "Forgking",
    tags: ["game", "web"],
    year: [2024, 2026],
    desc: "A browser platformer about a frog climbing from the ground into space and beyond.\n\nCharge jumps, double-jump between platforms, collect power-ups, and avoid sharks and aliens.\n\nWas made for an impromptu 24hr game jam and ended up winning, so I later extended with much more features, mechanics, and better level design.",
    thumbnailImg: forgking_thumb,
    collaborators: [
      { name: "Francois Combrinck", url: "https://github.com/CenturionLC" },
    ],
    sources: [
      {
        type: "website",
        url: "https://rec1dite.github.io/forgking",
      },
      {
        type: "github",
        url: "https://github.com/rec1dite/forgking",
      },
    ],
    showcase: [
      { caption: "Ground level", img: forgking_start },
      { caption: "Moon and planets", img: forgking_moon },
      { caption: "Jetpack", img: forgking_rocket },
      { caption: "Game over", img: forgking_kil },
      { caption: "Heaven", img: forgking_heaven },
    ],
  },
};
