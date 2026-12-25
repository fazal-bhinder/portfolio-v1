import type { StaticImageData } from "next/image";
import HelmImg from "@/public/projects/helm.jpeg";
import RevenueImg from "@/public/projects/revenue-os.jpeg";
import CarpetstoryImg from "@/public/projects/carpetstory.jpeg";
import TradelaneImg from "@/public/projects/tradelane.jpg";
import SpectreImg from "@/public/projects/thespectre.jpeg";
import ShallymarImg from "@/public/projects/shallymar.jpeg";
import MetadataImg from "@/public/projects/metadata.jpeg";
import FontGlitchImg from "@/public/projects/fontglitch.jpeg";
import DiscordImg from "@/public/projects/discordts.jpeg";
import EmojiImg from "@/public/projects/emojidig.jpg";
import DotoneImg from "@/public/projects/houseofdotone.jpg";
import SentinelImg from "@/public/projects/sentinel.jpg";
import TrashAI from "@/public/projects/TrashAI.jpeg";

export interface Project {
  title: string;
  /** a few words on what it is */
  kind: string;
  /** one short paragraph: what it is and what I did */
  description: string;
  /** the longer story, one paragraph per entry, for the project page */
  body?: string[];
  imageSrc: StaticImageData;
  year?: string;
  role?: string;
  stack?: string[];
  liveUrl?: string;
  githubUrl?: string;
  /** set for projects that have a film in public/reels/<slug>.mp4 */
  reel?: boolean;
  /** shown as an image card on the index; the rest go in the archive list */
  featured?: boolean;
}

/** the project's address under /work */
export const slugOf = (p: Project) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// in the order they are shown: the selected work first, then the archive
export const projects: Project[] = [
  {
    title: "The Spectre",
    reel: true,
    kind: "consultancy site",
    featured: true,
    year: "2026",
    stack: ["Astro", "GSAP", "Cloudflare Workers"],
    description:
      "The site of an AI consultancy and software studio for owner-run businesses.",
    body: [
      "The company changed from selling products to consulting, and the site had to say so. I rebuilt it twice in a month, the second time in Astro with its case studies as content.",
    ],
    imageSrc: SpectreImg,
    liveUrl: "https://thespectre.one",
  },
  {
    title: "Carpetstory",
    reel: true,
    kind: "trade catalogue",
    featured: true,
    year: "2026",
    role: "took over in august, now own it",
    stack: ["Next.js", "Sanity", "Shopify", "next-intl", "Cloudflare Workers", "MCP"],
    description:
      "The trade site of a Jaipur rug atelier, for interior designers, in English, French and German.",
    body: [
      "I joined an existing site and took it over: moved it off Vercel to a static build on Cloudflare Workers, moved it to a new domain without losing its search standing, and ran the search work across all three languages.",
      "The catalogue is also open to AI assistants. A public MCP server lets Claude, ChatGPT or Cursor search the rugs and read their specifications, and it is listed in the official MCP registry.",
      "A product feed built from Shopify keeps Google and Meta in step with the stock.",
    ],
    imageSrc: CarpetstoryImg,
    liveUrl: "https://carpetstory.co",
  },
  {
    title: "Tradelane",
    reel: true,
    kind: "margin engine",
    featured: true,
    year: "2026",
    role: "solo",
    stack: ["Python", "FastAPI", "Postgres", "React", "Vercel"],
    description:
      "Tells a cross-border seller what each product really earns on each marketplace, after shipping, duty, tariffs, VAT, fees and exchange rates.",
    body: [
      "Every number carries a label: a fact with its source and date, an assumption, an AI suggestion, or missing. Where a customs code is ambiguous it takes the highest rate, so a margin is never flattered.",
      "Profit jumps at fee bands and duty thresholds, so break-even and target prices are found by scanning and then bisecting rather than by a formula.",
      "An analyst answers questions by running the real engine, what-ifs included, and shows each step it took.",
    ],
    imageSrc: TradelaneImg,
    liveUrl: "https://tradelane-seven.vercel.app",
  },
  {
    title: "House of Dotone",
    reel: true,
    featured: true,
    kind: "company page",
    year: "2026",
    stack: ["HTML", "GSAP", "Cloudflare Workers"],
    description: "The one-page site of the holding company, in black and white.",
    imageSrc: DotoneImg,
    liveUrl: "https://thehouseof.one",
  },
  {
    title: "Shallymar",
    reel: true,
    kind: "art-rug gallery",
    featured: true,
    year: "2026",
    stack: ["Astro", "three.js", "GSAP", "Cloudflare Workers"],
    description:
      "The site for a line of thirteen hand-knotted art rugs: one long page and a page for each work.",
    body: [
      "I built the first version and the Astro rebuild. The page opens on a plaster relief drawn in WebGL.",
      "A small media pipeline turns the studio footage into AV1 and H.264, and the launch reels are cut one frame ahead of each beat of the music.",
    ],
    imageSrc: ShallymarImg,
    liveUrl: "https://shallymar.com",
  },
  {
    title: "Revenue OS",
    kind: "sales crm",
    featured: true,
    year: "2026",
    role: "solo",
    stack: ["FastAPI", "SQLAlchemy", "Postgres", "Next.js", "Docker", "Oracle Cloud"],
    description:
      "A sales CRM for more than one company at once: leads, quotes with approval, orders, invoices and payments.",
    body: [
      "Each company's records are fenced off inside the database itself, with row-level security, so a bug in the app cannot show one company another's data.",
      "It also answers email. Incoming replies are sorted, a draft is written for each, and a person chooses to send it, change it or write their own. A send that times out is marked unknown and is never sent twice.",
      "It runs in production behind a sign-in, so there is no public link.",
    ],
    imageSrc: RevenueImg,
  },
  {
    title: "Helm",
    kind: "crypto trading desk",
    featured: true,
    year: "2026",
    role: "solo",
    stack: ["Python", "NautilusTrader", "FastAPI", "Postgres", "Redis", "React"],
    description:
      "A crypto trading desk that runs day and night by itself. It picks, sizes and closes futures trades on live prices with simulated money, and tests every idea before trusting it.",
    body: [
      "Only the trading engine can place an order, and every order passes its risk guard: size caps, and a daily loss limit that halts the desk.",
      "I tested whether an AI model should choose the trades. Over 44,875 past cases, with coin names and dates hidden, its calls lost money after costs. So it gets no say in direction.",
      "The backtester covers 687 coins since 2020, including 165 that were later delisted, so the failures count too. It has turned down 385 strategy variants so far. The Lab page shows which experiments are running and which have failed.",
      "In December the engine froze every one to two hours. The cause was about 2,250 price messages a second on one thread. It now takes at most one price per coin every tenth of a second, and memory use is down from 1.8 GB to 442 MB.",
      "Eleven fixed rules catch faults such as a stale price feed or a position that drifts from the record. Each has its own fix and its own check. An AI repair agent used to back them up. I removed it: the common faults cleared in minutes without it.",
      "The pictures show sample data.",
    ],
    imageSrc: HelmImg,
  },
  {
    title: "Metadata Remover",
    kind: "privacy tool",
    year: "2026",
    role: "solo",
    stack: ["Astro", "TypeScript", "Cloudflare"],
    description:
      "Strips location, camera and AI tags from photos and videos in the browser, without re-encoding them. Nothing is uploaded.",
    body: [
      "It edits the file's container directly, so the pixels are untouched. After stripping it reads the result back and compares it with the original to prove that.",
      "It handles JPEG, PNG, WebP, GIF, TIFF, HEIC, AVIF, MP4 and MOV. The engine lives in its own library, lossless-metadata.",
      "The site allows no inline scripts at all, and works offline.",
    ],
    imageSrc: MetadataImg,
    liveUrl: "https://metadataremoverai.com",
  },
  {
    title: "Discord Timestamps",
    kind: "browser tool",
    year: "2026",
    role: "solo",
    stack: ["Astro", "TypeScript", "Cloudflare"],
    description:
      "Pick a time, copy a code, and every reader sees it in their own time zone. With a Unix converter, a Snowflake decoder and a free JSON API.",
    body: [
      "The time maths is its own library, discord-timestamp-kit, and stays right across daylight-saving changes.",
    ],
    imageSrc: DiscordImg,
    liveUrl: "https://discordtimestampgen.com",
  },
  {
    title: "FontGlitch",
    kind: "text generator",
    year: "2026",
    role: "solo",
    stack: ["Astro", "TypeScript", "Cloudflare"],
    description:
      "A glitch text generator with real control over the chaos: separate sliders for above, through and below, and previews for Instagram, Discord and WhatsApp.",
    body: [
      "The generator is its own library, zalgo-kit. It is seeded, so the same settings always give the same text.",
    ],
    imageSrc: FontGlitchImg,
    liveUrl: "https://fontglitch.com",
  },
  {
    title: "EmojiDig",
    kind: "emoji search",
    year: "2026",
    role: "solo",
    stack: ["Astro", "Cloudflare Workers"],
    description:
      "Find an emoji by feeling, object or slang and copy it. 1,759 emoji, each with its own page.",
    imageSrc: EmojiImg,
    liveUrl: "https://emojidig.com",
  },
  {
    title: "Sentinel",
    kind: "llm monitoring",
    description:
      "Catches LLM providers silently changing their response shape: the kind of drift where parsing still succeeds but cost reads null.",
    imageSrc: SentinelImg,
    liveUrl: "https://sentinel-nu-lyart.vercel.app",
    githubUrl: "https://github.com/fazal-bhinder/sentinel",
  },
  {
    title: "TrashAI",
    kind: "browser ide",
    description:
      "A browser IDE that turns a prompt into a running full-stack app with GPT-4o and WebContainers. No local setup needed.",
    imageSrc: TrashAI,
    liveUrl: "https://trashai.vercel.app/",
    githubUrl: "https://github.com/fazal-bhinder/TrashAI",
  },
];
