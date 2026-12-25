import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { projects, slugOf, type Project } from "./data/projects";
import { experience } from "./data/experience";
import { RESUME_URL } from "./data/links";
import { MERGED_URL, openSource } from "./data/open-source";
import { Footer } from "./components/footer";

const featured = projects.filter((p) => p.featured);
const archive = projects.filter((p) => !p.featured);

const no = (n: number) => String(n).padStart(2, "0");
const i = (n: number) => ({ "--i": n }) as CSSProperties;

const intro = [
  ["role", "full stack engineer"],
  ["now", "house of dotone: carpetstory, shallymar, the spectre"],
  ["stack", "python, typescript, postgres"],
  ["based", "delhi, india"],
];

/*
 * Where each card sits on the 12 columns from `lg` up. They repeat in threes:
 * one centred, then a pair on one row with the second hanging lower.
 * Every picture is shown whole, with its caption underneath, so nothing is
 * cropped and nothing can run into its neighbour.
 */
const places = [
  "lg:col-span-8 lg:col-start-3",
  "lg:col-span-6 lg:col-start-1",
  "lg:col-span-5 lg:col-start-8 lg:mt-48",
];

function Card({ project, n }: { project: Project; n: number }) {
  return (
    <li className={`col-span-12 ${places[n % places.length]}`}>
      <Link href={`/work/${slugOf(project)}`} data-morph className="rise-view block">
        <div data-gl="media">
          <Image
            src={project.imageSrc}
            alt=""
            placeholder="blur"
            priority={n === 0}
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="lean h-auto w-full"
          />
        </div>
        <div data-gl="text" className="mt-3 flex flex-wrap items-baseline gap-x-5">
          <span>{no(n + 1)}</span>
          <h3 className="text-d2 lowercase tracking-[-0.03em]">{project.title}</h3>
          <span className="ml-auto lowercase">
            / {project.kind}
            {project.year && `, ${project.year}`}
          </span>
        </div>
      </Link>
    </li>
  );
}

export default function Home() {
  return (
    <>
      <section className="px-2.5">
        <h1 data-gl="sweep" className="sweep split whitespace-nowrap text-[calc((100vw-1.25rem)/4.29)] lowercase leading-[0.8] tracking-[-0.055em]">
          Fazal Singh
        </h1>

        <div className="mt-12 grid grid-cols-12 gap-x-5 lg:mt-20" data-links>
          <p data-gl="text" className="rise col-span-4 text-right text-d2 tracking-[-0.03em] lg:col-span-2 lg:col-start-7" style={i(6)}>
            i build
          </p>
          <p data-gl="text" className="rise col-span-8 text-d2 tracking-[-0.03em] lg:col-span-4" style={i(6)}>
            the whole thing: the feature, the pipeline behind it, and the dashboard that watches it.
          </p>

          <dl className="col-span-12 mt-5 grid grid-cols-subgrid">
            {intro.map(([term, detail], n) => (
              <div key={term} data-gl="text" className="rise col-span-12 grid grid-cols-subgrid" style={i(8 + n)}>
                <dt className="col-span-4 text-right lg:col-span-2 lg:col-start-7">{term}</dt>
                <dd className="col-span-8 lg:col-span-4">{detail}</dd>
              </div>
            ))}
            <div data-gl="text" className="rise col-span-12 grid grid-cols-subgrid" style={i(8 + intro.length)}>
              <dt className="col-span-4 text-right lg:col-span-2 lg:col-start-7">more</dt>
              <dd className="col-span-8 lg:col-span-4">
                <Link href="/about">about</Link>,{" "}
                <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                  resume<span className="out">&#8599;&#xFE0E;</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="px-2.5 pt-24 lg:pt-36">
        <h2 data-gl="text" className="rise mb-8" style={i(14)}>
          selected work <sup className="opacity-55">({featured.length})</sup>
        </h2>
        <ul className="grid grid-cols-12 items-start gap-x-5 gap-y-16 lg:gap-y-40" data-links>
          {featured.map((project, n) => (
            <Card key={project.title} project={project} n={n} />
          ))}
        </ul>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">
          archive <sup className="opacity-55">({archive.length})</sup>
        </h2>
        <div data-gl="text" className="mb-5 hidden grid-cols-12 gap-x-5 opacity-55 lg:grid">
          <div className="col-span-1">N°</div>
          <div className="col-span-5">project</div>
          <div className="col-span-3">what</div>
          <div className="col-span-3">year</div>
        </div>
        <ul data-links>
          {archive.map((project, n) => (
            <li key={project.title} data-gl="text" className="rise-view">
              <Link
                href={`/work/${slugOf(project)}`}
                className="grid grid-cols-12 gap-x-5 py-1 text-d2 lowercase tracking-[-0.03em]"
              >
                <span className="col-span-2 lg:col-span-1">{no(featured.length + n + 1)}</span>
                <span className="col-span-10 lg:col-span-5">{project.title}</span>
                <span className="col-span-10 col-start-3 text-[0.8125rem] leading-[1.43] tracking-[-0.01em] opacity-55 lg:col-span-3 lg:col-start-auto lg:text-d2 lg:leading-[1.05] lg:tracking-[-0.03em] lg:opacity-100">
                  {project.kind}
                </span>
                <span className="hidden lg:col-span-3 lg:block">
                  {project.year}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">
          experience <sup className="opacity-55">({experience.length})</sup>
        </h2>
        <ul className="grid grid-cols-12 gap-x-5 gap-y-12 lg:gap-y-20" data-links>
          {experience.map((job) => (
            <li key={job.id} data-gl="text" className="rise-view col-span-12 grid grid-cols-subgrid">
              <p className="col-span-12 mb-2 lowercase opacity-55 lg:col-span-2 lg:mb-0 lg:text-right">{job.duration}</p>
              <div className="col-span-12 lg:col-span-8">
                <h3 className="text-d2 lowercase tracking-[-0.03em]">{job.company}</h3>
                <p className="mt-1 lowercase opacity-55">{job.position}</p>
                <p className="mt-4 max-w-[40ch] text-d2 lowercase tracking-[-0.03em]">{job.summary}</p>
              </div>
            </li>
          ))}
          <li data-gl="text" className="col-span-12 lg:col-span-8 lg:col-start-3">
            <Link href="/about">the full record, on the about page</Link>
          </li>
        </ul>
      </section>

      <section className="px-2.5 pt-24 lg:pt-48">
        <h2 data-gl="text" className="mb-8">open source</h2>
        <p data-gl="text" className="rise-view mb-12 max-w-[40ch] text-d2 lowercase tracking-[-0.03em]">
          100+ merged pull requests across 60+ projects: fixes, tests and docs. a few of them:
        </p>
        <ul data-links>
          {openSource.map((item) => (
            <li key={item.project} data-gl="text" className="rise-view">
              <a
                href={`https://github.com/${item.repo}/pull/${item.pr}`}
                target="_blank"
                rel="noopener noreferrer"
                className="grid grid-cols-12 gap-x-5 py-1 text-d2 lowercase tracking-[-0.03em]"
              >
                <span className="col-span-12 lg:col-span-5 lg:col-start-2">
                  {item.project}
                  <span className="out">&#8599;&#xFE0E;</span>
                </span>
                <span className="col-span-12 text-[0.8125rem] leading-[1.43] tracking-[-0.01em] opacity-55 lg:col-span-6 lg:text-d2 lg:leading-[1.05] lg:tracking-[-0.03em] lg:opacity-100">
                  {item.what}
                </span>
              </a>
            </li>
          ))}
          <li data-gl="text" className="mt-5 lg:ml-[calc(100%/12)]">
            <a href={MERGED_URL} target="_blank" rel="noopener noreferrer">
              all of them, on github<span className="out">&#8599;&#xFE0E;</span>
            </a>
          </li>
        </ul>
      </section>

      <Footer />
    </>
  );
}
