import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { projects, slugOf } from "../../data/projects";
import { gallery } from "../../data/gallery";
import { NextProject } from "../../components/next-project";
import { Reel } from "../../components/reel";

type Props = { params: Promise<{ slug: string }> };

const i = (n: number) => ({ "--i": n }) as CSSProperties;
const host = (url: string) => new URL(url).host.replace(/^www\./, "");
const row = "col-span-full grid grid-cols-subgrid items-baseline";
const term = "col-span-3 text-right lg:col-span-1";
const val = "col-span-9 lg:col-span-4";
const big = "text-d2 lowercase tracking-[-0.03em]";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: slugOf(p) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => slugOf(p) === slug);
  return project ? { title: project.title, description: project.description } : {};
}

export default async function Work({ params }: Props) {
  const { slug } = await params;
  const at = projects.findIndex((p) => slugOf(p) === slug);
  if (at < 0) notFound();
  const project = projects[at];
  const next = projects[(at + 1) % projects.length];
  const prev = projects[(at + projects.length - 1) % projects.length];

  const facts = [
    ["type", project.kind],
    ["role", project.role],
    ["year", project.year],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <>
      <article className="grid grid-cols-12 items-start gap-x-5 gap-y-12 px-2.5 pt-10 lg:pt-20">
        <div className="col-span-12 lg:col-span-7">
          <h1 data-gl="text" className="rise text-d1 lowercase tracking-[-0.05em]">
            {project.title}
          </h1>
          <div data-gl="media" data-gl-hero className="mt-12 lg:mt-40">
            <Image
              src={project.imageSrc}
              alt={`${project.title}, screenshot`}
              placeholder="blur"
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>

        {/* the facts stay in view while the picture scrolls past */}
        <div className="col-span-12 grid grid-cols-subgrid gap-y-8 lg:sticky lg:top-24 lg:col-span-5 lg:pt-16" data-links>
          <dl data-gl="text" className="rise col-span-full grid grid-cols-subgrid" style={i(3)}>
            {facts.map(([name, detail]) => (
              <div key={name} className={row}>
                <dt className={term}>{name}</dt>
                <dd className={`${val} ${big}`}>{detail}</dd>
              </div>
            ))}
          </dl>

          {project.stack && (
            <dl data-gl="text" className={`rise ${row}`} style={i(4)}>
              <dt className={term}>made of</dt>
              <dd className={`${val} ${big}`}>{project.stack.join(" / ")}</dd>
            </dl>
          )}

          <dl data-gl="text" className={`rise ${row}`} style={i(5)}>
            <dt className={term}>info</dt>
            <dd className={`${val} ${big}`}>{project.description}</dd>
          </dl>

          {project.body?.map((text, n) => (
            <dl key={n} data-gl="text" className={`rise ${row}`} style={i(6 + n)}>
              <dt className={term}>{n === 0 && "more info"}</dt>
              <dd className={`${val} lowercase`}>{text}</dd>
            </dl>
          ))}

          {(project.liveUrl || project.githubUrl) && (
            <dl data-gl="text" className={`rise ${row}`} style={i(9)}>
              <dt className={term}>see it</dt>
              <dd className={`${val} ${big}`}>
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="block">
                    {host(project.liveUrl)}
                    <span className="out">&#8599;&#xFE0E;</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="block">
                    source
                    <span className="out">&#8599;&#xFE0E;</span>
                  </a>
                )}
              </dd>
            </dl>
          )}
        </div>
      </article>

      {/* the whole site, scrolled; or, where there is no live site to film, more stills */}
      {project.reel ? (
        <section aria-label="The site" className="grid grid-cols-12 gap-x-5 px-2.5 pt-36 lg:pt-56">
          <p data-gl="text" className="rise-view col-span-12 mb-3 lg:col-span-10 lg:col-start-2">
            the whole site, top to bottom
          </p>
          <div className="col-span-12 lg:col-span-10 lg:col-start-2">
            <Reel slug={slug} title={project.title} />
          </div>
        </section>
      ) : (
        gallery[slug] && (
          <section aria-label="More pictures" className="grid grid-cols-12 gap-x-5 gap-y-20 px-2.5 pt-36 lg:pt-56">
            {gallery[slug].map((picture, n) => (
              <div
                key={n}
                data-gl="media"
                // they step across the page: left, right, centre
                className={`col-span-12 ${["lg:col-span-9 lg:col-start-1", "lg:col-span-9 lg:col-start-4", "lg:col-span-10 lg:col-start-2"][n % 3]}`}
              >
                <Image
                  src={picture}
                  alt={`${project.title}, another view`}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 83vw, 100vw"
                  className="h-auto w-full"
                />
              </div>
            ))}
          </section>
        )
      )}

      {/* the page ends here: no footer, the next project is the way on */}
      <nav aria-label="More projects" className="flex min-h-svh flex-col justify-end px-2.5 pb-8 pt-36" data-links>
        <div className="flex items-end justify-between gap-x-5">
          <NextProject href={`/work/${slugOf(next)}`} title={next.title} />
          <p className="hidden pb-4 text-right lg:block">
            keep scrolling
            <br />
            for next project
          </p>
        </div>
        <div className="mt-8 flex gap-x-10">
          <span className="tabular-nums">
            {String(at + 1).padStart(2, "0")} / {projects.length}
          </span>
          <Link href={`/work/${slugOf(prev)}`} className="lowercase">
            previous—{prev.title}
          </Link>
          <Link href="/">index</Link>
        </div>
      </nav>
    </>
  );
}
