"use client";

import { useEffect, useRef } from "react";

/**
 * A silent, looping film of the live site being scrolled, top to bottom.
 * It plays only while it is on screen. Visitors who asked for less motion get
 * a still with ordinary video controls instead.
 */
export function Reel({ slug, title }: { slug: string; title: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.controls = true;
      return;
    }
    const watch = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? void node.play().catch(() => {}) : node.pause()),
      { threshold: 0.2 },
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  return (
    <video
      ref={video}
      src={`/reels/${slug}.mp4`}
      poster={`/reels/${slug}.jpg`}
      width={1280}
      height={800}
      loop
      muted
      playsInline
      preload="metadata"
      aria-label={`${title}: the live site, scrolled from top to bottom`}
      className="h-auto w-full"
    />
  );
}
