import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[calc(100svh-4.5rem)] grid-cols-12 content-end gap-x-5 gap-y-8 px-2.5 pb-8">
      <h1 data-gl="text" className="col-span-12 text-[clamp(8rem,23vw,22rem)] leading-[0.76] tracking-[-0.06em]">
        404
      </h1>
      <p data-gl="text" className="col-span-4 text-right text-d2 tracking-[-0.03em] lg:col-span-2 lg:col-start-7">
        nothing
      </p>
      <p data-gl="text" className="col-span-8 text-d2 tracking-[-0.03em] lg:col-span-4" data-links>
        lives at this address. <Link href="/">back to the index</Link>
      </p>
    </section>
  );
}
