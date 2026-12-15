"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/** Smooth wheel scrolling, and the scroll speed published as --v for CSS. */
export function Smooth() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const lenis = new Lenis({ autoRaf: true });
    // ponytail: one custom property on <html> restyles the page each scroll
    // frame. Fine at this size; move to per-element WAAPI if the page grows.
    const off = lenis.on("scroll", ({ velocity }) => {
      if (root.classList.contains("gl")) return; // the canvas does these effects itself
      root.style.setProperty("--v", Math.max(-40, Math.min(40, velocity)).toFixed(2));
    });
    return () => {
      off();
      lenis.destroy();
      root.style.removeProperty("--v");
    };
  }, []);
  return null;
}
