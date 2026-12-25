export interface Experience {
  id: number;
  company: string;
  position: string;
  duration: string;
  description?: string;
  /** the full record, shown on request */
  points?: string[];
  /** one line on what the job was */
  summary: string;
  /** the few things worth reading first */
  highlights: { title: string; detail: string }[];
  isActive?: boolean;
}

export const experience: Experience[] = [
  {
    id: 1,
    company: "House of Dotone",
    position: "Full Stack Engineer · Carpetstory, Shallymar, The Spectre",
    duration: "Apr. 2026 – Present",
    summary:
      "I own the tech for three brands: the backend that runs their operations, the console the team works in, a sales CRM, and their websites.",
    highlights: [
      {
        title: "Operations backend",
        detail:
          "One service behind three brands: email replies sent on approval, WhatsApp, Discord approvals, Instagram publishing and Shopify stock. Self-hosted on free-tier cloud.",
      },
      {
        title: "Team console",
        detail: "The dashboard the team runs the brands from. Next.js, and live: Postgres streams each change to it.",
      },
      {
        title: "Work by asking",
        detail:
          "The team can ask Claude which leads need an answer and get a draft reply. It sees only what that person may see, and it never sends. Built on an MCP server.",
      },
      {
        title: "Revenue OS",
        detail: "A sales CRM for more than one company, with AI-drafted replies that a person approves.",
      },
      {
        title: "Three websites",
        detail: "Carpetstory in three languages with a public MCP server, Shallymar, and The Spectre.",
      },
    ],
    points: [
      "Own the tech build for House of Dotone's three brands, with merge and deploy authority.",
      "Run the operations backend (FastAPI, Postgres with pgvector) on Oracle Cloud's free tier: approval-gated email replies, WhatsApp, Discord approvals, Instagram publishing and Shopify stock.",
      "Built the team console in Next.js, with live updates from Postgres triggers on 29 tables, and moved it, and the Carpetstory site, to Cloudflare Workers.",
      "Let the team work by asking an AI assistant: through the backend's MCP server it finds the leads that need an answer, drafts the reply and updates tickets, but never sends.",
      "Built Revenue OS, a multi-company sales CRM with row-level security and an email bridge that never sends twice.",
      "Took over carpetstory.co: domain move, search work in English, French and German, and a public MCP server for the catalogue.",
      "Built shallymar.com and rebuilt thespectre.one.",
    ],
    isActive: true,
  },
  {
    id: 2,
    company: "Psylief Technologies",
    position: "Backend Developer Intern",
    duration: "Aug. 2025 – Mar. 2026",
    summary:
      "I helped a services company build its first product, an engineering analytics platform, working directly with the CEO.",
    highlights: [
      {
        title: "Faster ingestion",
        detail: "RabbitMQ workers took large Jira and GitHub payloads from minutes to under 30 seconds.",
      },
      {
        title: "Ask-your-sprint search",
        detail: "Natural-language search over sprint and PR history. Answers in under 5 seconds.",
      },
      {
        title: "Live sprint dashboard",
        detail: "FastAPI and React on Jira and GitHub webhooks, replacing manual exports.",
      },
    ],
    points: [
      "Helped a services company build its first product, an engineering analytics platform, working directly with the CEO.",
      "Moved ingestion onto RabbitMQ workers. Large Jira and GitHub payloads went from minutes to under 30 seconds.",
      "Built natural-language search over sprint and PR history with the OpenAI API. Managers got answers in under 5 seconds instead of digging through Jira.",
      "Replaced manual Jira exports with a live sprint dashboard (FastAPI, React) fed by Jira and GitHub webhooks.",
    ],
    isActive: false,
  },
];
