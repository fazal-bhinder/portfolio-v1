"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Smooth wheel scrolling, and the scroll speed published as --v for CSS.
 * A new page always opens at the top: Lenis outlives navigation and would
 * otherwise carry on gliding towards where the old page was scrolled to.
 * Back and forward keep the browser's own restored position.
 */
export function Smooth() {
  const lenis = useRef<Lenis | null>(null);
  const back = useRef(false);
  const path = usePathname();

  useEffect(() => {
    const onPop = () => (back.current = true);
    window.addEventListener("popstate", onPop);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => window.removeEventListener("popstate", onPop);
    const root = document.documentElement;
    const l = (lenis.current = new Lenis({ autoRaf: true }));
    // ponytail: one custom property on <html> restyles the page each scroll
    // frame. Fine at this size; move to per-element WAAPI if the page grows.
    const off = l.on("scroll", ({ velocity }) => {
      if (root.classList.contains("gl")) return; // the canvas does these effects itself
      root.style.setProperty("--v", Math.max(-40, Math.min(40, velocity)).toFixed(2));
    });
    return () => {
      window.removeEventListener("popstate", onPop);
      off();
      l.destroy();
      lenis.current = null;
      root.style.removeProperty("--v");
    };
  }, []);

  useEffect(() => {
    if (back.current) {
      back.current = false;
      lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true }); // follow the restored spot
      return;
    }
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [path]);

  return null;
}
