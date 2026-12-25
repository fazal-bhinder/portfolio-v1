import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { experience } from "../data/experience";
import { Footer } from "../components/footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Fazal Singh is a full stack engineer in Delhi, India, who owns the tech at House of Dotone. Experience, results and toolkit.",
};

const i = (n: number) => ({ "--i": n }) as CSSProperties;

const numbers = [
  { value: "4–6×", note: "faster on the busiest API path, with answers that match byte for byte." },
  { value: "100+", note: "pull requests merged into open source projects that are not mine." },
  { value: "100", note: "on all four lighthouse scores, on mobile, for my site starter." },
  { value: "<30s", note: "to ingest large jira and github payloads. it used to take minutes." },
];

const toolkit = [
  { name: "languages", items: ["Python", "TypeScript", "JavaScript", "SQL"] },
  { name: "frameworks", items: ["FastAPI", "Node.js", "React", "Next.js", "Astro", "three.js"] },
  {
    name: "infra & ai",
    items: [
      "PostgreSQL",
      "Redis",
      "RabbitMQ",
      "Docker",
      "GitHub Actions",
      "Cloudflare Workers",
      "Vercel",
      "Oracle Cloud",
      "OpenAI & Anthropic",
      "MCP servers",
      "RAG & Embeddings",
      "LLM Agents",
    ],
  },
];

const label = "col-span-12 mb-2 opacity-55 lg:col-span-2 lg:mb-0 lg:text-right";
const big = "text-d2 lowercase tracking-[-0.03em]";

export default function About() {
  return (
    <>
      <section className="px-2.5 pt-10 lg:pt-16">
        <h1 data-gl="text" className="rise text-d1 lowercase tracking-[-0.05em]">
          Fazal Singh,
          <br />
          full stack engineer.
        </h1>

        <div className="mt-12 grid grid-cols-12 gap-x-5 gap-y-6 lg:mt-24">
          <p data-gl="text" className={`rise col-span-12 lg:col-span-5 lg:col-start-3 ${big}`} style={i(3)}>
            i’m based in delhi, india. i take products from the first commit to the day real people depend
            on them.
          </p>
          <p data-gl="text" className={`rise col-span-12 lg:col-span-5 lg:col-start-3 ${big}`} style={i(4)}>
            today i own the tech at house of dotone: the backend that runs three brands, the console
            the team works in, a sales CRM and their websites. on the side i build small tools that
            people actually use. mostly python, typescript and postgres.
          </p>
        </div>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">in numbers</h2>
        <dl className="grid grid-cols-12 gap-x-5 gap-y-10">
          {numbers.map((n) => (
            <div key={n.value} data-gl="text" className="rise-view col-span-6 lg:col-span-3">
              <dd className="text-[clamp(2.25rem,5.4vw,5rem)] leading-none tracking-[-0.05em] tabular-nums">
                {n.value}
              </dd>
              <dt className="mt-3 max-w-[30ch] opacity-55">{n.note}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">experience</h2>
        <div className="grid grid-cols-12 gap-x-5 gap-y-20 lg:gap-y-32">
          {experience.map((job) => (
            <article key={job.id} data-gl="text" className="rise-view col-span-12 grid grid-cols-subgrid">
              <p className={label}>{job.duration}</p>
              <div className="col-span-12 lg:col-span-8">
                <h3 className={big}>{job.company}</h3>
                <p className="mt-1 opacity-55">{job.position}</p>
                <p className={`mt-6 max-w-[40ch] ${big}`}>{job.summary}</p>
                <dl className="mt-8 grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                  {job.highlights.map((item) => (
                    <div key={item.title}>
                      <dt className="lowercase">{item.title}</dt>
                      <dd className="max-w-[44ch] opacity-55">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">toolkit</h2>
        <dl className="grid grid-cols-12 gap-x-5 gap-y-8">
          {toolkit.map((group) => (
            <div key={group.name} data-gl="text" className="rise-view col-span-12 grid grid-cols-subgrid">
              <dt className={label}>{group.name}</dt>
              <dd className={`col-span-12 lg:col-span-8 ${big}`}>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Footer />
    </>
  );
}
