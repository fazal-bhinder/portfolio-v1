"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The end of a project page. Keep scrolling past the bottom and the next
 * title fills in from the left; when it is full, you are taken there.
 * Without a wheel it is a plain link.
 */
export function NextProject({ href, title }: { href: string; title: string }) {
  const router = useRouter();
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let progress = 0;
    let done = false;
    const onWheel = (e: WheelEvent) => {
      if (done) return;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      progress = atEnd ? Math.min(Math.max(progress + e.deltaY / 1600, 0), 1) : 0;
      fill.current!.style.clipPath = `inset(0 ${100 - progress * 100}% 0 0)`;
      if (progress >= 1) {
        done = true;
        router.push(href);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [href, router]);

  const words = (
    <>
      next—
      <br />
      {title}
    </>
  );
  return (
    <Link href={href} className="relative block w-fit text-d1 lowercase tracking-[-0.05em]">
      <span className="opacity-45">{words}</span>
      <span ref={fill} aria-hidden className="absolute inset-0" style={{ clipPath: "inset(0 100% 0 0)" }}>
        {words}
      </span>
    </Link>
  );
}
