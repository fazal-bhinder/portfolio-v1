"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { startGl, wantsGl } from "../gl/engine";

export function Gl() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof startGl>>(null);
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const node = canvas.current;
    let cancelled = false;
    // text is copied from the browser's layout, so the font has to be in first
    const begin = async () => {
      await document.fonts.ready;
      if (cancelled) return;
      engine.current = node && wantsGl() ? startGl(node) : null;
      if (!engine.current) root.classList.remove("gl-pending");
    };
    // behind the preloader, the opening waits for the visitor to enter
    if (root.classList.contains("pre")) window.addEventListener("enter", begin, { once: true });
    else void begin();
    return () => {
      cancelled = true;
      window.removeEventListener("enter", begin);
      engine.current?.stop();
      engine.current = null;
    };
  }, []);

  // a new page brings new things to draw
  useEffect(() => {
    engine.current?.scan();
  }, [path]);

  return (
    <canvas
      ref={canvas}
      data-gl-canvas
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
