"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useSound } from "./sound";

const COUNT_MS = 2200;
const i = (n: number) => ({ "--i": n }) as CSSProperties;
const label = "col-span-2 col-start-7 text-right";
const value = "col-span-4";

/**
 * First visit on a desktop: a count to 100, then a fair warning with two
 * switches, and one click to enter. That click is also what lets the sound
 * start. Shown only while <html> has the `pre` class, set before first paint
 * by gl/gate.ts; CSS takes it away again if this script never runs.
 */
export function Preloader() {
  const { setEnabled } = useSound();
  const number = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [motion, setMotion] = useState(true);
  const [sound, setSound] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  // the count runs on the frame clock and eases out, so it never steps or stalls
  useEffect(() => {
    if (!document.documentElement.classList.contains("pre")) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min((now - start) / COUNT_MS, 1);
      const eased = 1 - (1 - t) ** 3;
      number.current!.textContent = String(Math.round(eased * 100)).padStart(2, "0");
      line.current!.style.transform = `scaleX(${eased})`;
      if (t < 1) raf = requestAnimationFrame(tick);
      else setReady(true);
    };
    // wait for the typeface, so the digits do not change shape mid-count
    void document.fonts.ready.then(() => (raf = requestAnimationFrame(tick)));
    return () => cancelAnimationFrame(raf);
  }, []);

  const enter = () => {
    sessionStorage.setItem("entered", "1");
    if (!motion) sessionStorage.setItem("plain", "1");
    setEnabled(sound);
    document.documentElement.classList.remove("pre");
    window.dispatchEvent(new Event("enter"));
    setLeaving(true);
    setTimeout(() => setGone(true), 1200);
  };

  if (gone) return null;
  return (
    <div
      className={`preloader fixed inset-0 z-50 content-end bg-bg px-2.5 pb-8 ${ready ? "cursor-pointer" : ""} ${leaving ? "leaving" : ""}`}
      onClick={ready ? enter : undefined}
    >
      <div className="grid grid-cols-12 items-end gap-x-5">
        <div
          aria-hidden
          className="col-span-6 col-start-1 row-start-1 text-[clamp(8rem,23vw,22rem)] leading-[0.76] tracking-[-0.06em] tabular-nums"
        >
          <span ref={number}>00</span>
        </div>

        {/* same two columns as the intro it gives way to */}
        <div
          className="gate col-span-12 col-start-1 row-start-1 grid grid-cols-subgrid gap-y-5 pb-3"
          data-shown={ready}
          inert={!ready}
          data-links
        >
          <p className={`gate-row text-d2 tracking-[-0.03em] ${label}`} style={i(0)}>
            heads up
          </p>
          <p className={`gate-row text-d2 tracking-[-0.03em] ${value}`} style={i(0)}>
            this site moves, flashes and makes sound.
          </p>

          <div className="gate-row col-span-full grid grid-cols-subgrid" style={i(1)} onClick={(e) => e.stopPropagation()}>
            <span className={label}>motion</span>
            <span className={value}>
              <button type="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>
                {motion ? "on" : "off"}
              </button>
            </span>
            <span className={label}>sound</span>
            <span className={value}>
              <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)}>
                {sound ? "on" : "off"}
              </button>
            </span>
          </div>

          <div className={`gate-row col-start-9 ${value}`} style={i(2)}>
            <button type="button" onClick={enter} className="gate-enter">
              click anywhere to enter
            </button>
          </div>
        </div>
      </div>
      <div ref={line} className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-fg" />
    </div>
  );
}
