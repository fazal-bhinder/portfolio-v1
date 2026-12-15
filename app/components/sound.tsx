"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import * as synth from "../sound/synth";
import { projects, slugOf } from "../data/projects";

const STORAGE_KEY = "sound-enabled";

type Sound = { enabled: boolean; setEnabled: (on: boolean) => void };
const SoundContext = createContext<Sound>({ enabled: false, setEnabled: () => {} });
export const useSound = () => useContext(SoundContext);

/** every page sits in its own key, a few semitones from home */
const PROJECT_KEYS = [3, -4, 5, -2, 2, -5, 4, -3, 1, -1];
function keyOf(path: string) {
  if (path === "/") return 0;
  if (path === "/about") return -7;
  const at = projects.findIndex((p) => path === `/work/${slugOf(p)}`);
  return at < 0 ? 0 : PROJECT_KEYS[at % PROJECT_KEYS.length];
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setOn] = useState(false);
  const path = usePathname();

  const setEnabled = useCallback((on: boolean) => {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    setOn(on);
    // this runs inside the click that asked for it, which is what lets sound start
    if (on) synth.start();
    else synth.stop();
  }, []);

  // a returning visitor who left sound on gets it back at their first click or key
  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY) !== "on") return;
    setOn(true);
    const wake = () => synth.start();
    window.addEventListener("pointerdown", wake, { once: true });
    window.addEventListener("keydown", wake, { once: true });
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);

  // arriving somewhere: glide to its key and land on it
  const first = useRef(true);
  useEffect(() => {
    synth.tone(keyOf(path));
    if (!first.current) synth.drop();
    first.current = false;
  }, [path]);

  // the page plays the synth
  useEffect(() => {
    if (!enabled) return;
    let lastMove = 0;
    let lastKick = 0;
    let lastY = window.scrollY;
    let rest = 0;

    const onMove = (e: PointerEvent) => {
      if (e.timeStamp - lastMove > 1500) synth.swell();
      lastMove = e.timeStamp;
    };
    const onScroll = () => {
      synth.scrolled(window.scrollY - lastY);
      lastY = window.scrollY;
      clearTimeout(rest);
      rest = window.setTimeout(() => synth.scrolled(0), 150);
    };
    const card = (e: Event) => (e.target as Element | null)?.closest?.("a[data-morph]");
    const onOver = (e: MouseEvent) => {
      const from = e.relatedTarget as Element | null;
      const link = card(e);
      if (!link || link.contains(from) || e.timeStamp - lastKick < 500) return;
      lastKick = e.timeStamp;
      synth.kick();
    };
    const onClick = (e: MouseEvent) => {
      if (card(e)) synth.whoosh();
      // any link to another page of this site: the sound sags as you leave
      const link = (e.target as Element | null)?.closest?.("a");
      if (link && link.origin === location.origin && link.target !== "_blank" && link.pathname !== location.pathname)
        synth.leave();
    };
    const theme = new MutationObserver((changes) => {
      const was = (changes[0].oldValue ?? "").includes("light");
      if (was !== document.documentElement.classList.contains("light")) synth.burst();
    });
    theme.observe(document.documentElement, { attributeFilter: ["class"], attributeOldValue: true });
    // no sound from a tab nobody is looking at
    const onHide = () => (document.hidden ? synth.stop() : synth.start());

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseover", onOver);
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(rest);
      theme.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [enabled]);

  return <SoundContext.Provider value={{ enabled, setEnabled }}>{children}</SoundContext.Provider>;
}

export function SoundToggle() {
  const { enabled, setEnabled } = useSound();
  return (
    <button
      type="button"
      aria-label={`sound: ${enabled ? "on" : "off"}`}
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
    >
      {enabled ? "on" : "off"}
    </button>
  );
}

/**
 * Bottom right: the sound drawn as one line, its pitch in hz, and, behind a
 * click on the line, the six sliders that change it.
 */
export function Scope() {
  const { enabled } = useSound();
  const [shown, setShown] = useState(true);
  const [open, setOpen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hz = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (!enabled || !shown || !pen) return;
    const { width, height } = pen.canvas;
    const wave = new Uint8Array(new ArrayBuffer(512));
    let raf = 0;
    let frame = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const root = synth.read(wave);
      pen.clearRect(0, 0, width, height);
      pen.beginPath();
      for (let x = 0; x < width; x++) {
        const y = height / 2 + ((wave[Math.floor((x / width) * wave.length)] - 128) / 128) * height * 0.9;
        if (x) pen.lineTo(x, y);
        else pen.moveTo(x, y);
      }
      pen.strokeStyle = "#fff";
      pen.lineWidth = 2;
      pen.stroke();
      if (frame++ % 10 === 0 && hz.current) hz.current.textContent = `${root.toFixed(1)} hz`;
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [enabled, shown]);

  if (!enabled) return null;
  return (
    <aside
      aria-label="Sound"
      data-links
      className="fixed bottom-5 right-2.5 z-40 hidden w-56 text-white mix-blend-difference lg:block"
    >
      {open && (
        <div id="knobs" className="mb-4 grid grid-cols-[3rem_1fr] items-center gap-x-3 gap-y-1">
          {synth.KNOBS.map((knob) => (
            <label key={knob} className="col-span-2 grid grid-cols-subgrid items-center">
              <span className="text-right">{knob}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                defaultValue={synth.knobs[knob]}
                onChange={(e) => synth.set(knob, Number(e.target.value))}
                className="knob"
              />
            </label>
          ))}
        </div>
      )}
      <div className="flex items-center justify-end gap-x-3 whitespace-nowrap">
        {shown && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls="knobs"
            aria-label="Sound controls"
            onClick={() => setOpen(!open)}
            className="!opacity-100"
          >
            <canvas ref={canvas} width={176} height={40} className="h-5 w-[5.5rem]" />
          </button>
        )}
        {shown && <span ref={hz} className="w-[4.5rem] tabular-nums" />}
        <span>
          scope:{" "}
          <button type="button" aria-pressed={shown} onClick={() => (setShown(!shown), setOpen(false))}>
            {shown ? "on" : "off"}
          </button>
        </span>
      </div>
    </aside>
  );
}
