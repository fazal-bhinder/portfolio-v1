"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { RESUME_URL } from "../data/links";
import { SoundToggle } from "./sound";

const pages = [{ href: "/about", label: "about" }];

const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});

/** Local time where I am, so a visitor knows whether I am awake. */
function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(time.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">india {now}</span>;
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // the stored theme is only known in the browser
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const theme = mounted && resolvedTheme === "light" ? "light" : "dark";

  const flip = () => {
    const apply = () => flushSync(() => setTheme(theme === "dark" ? "light" : "dark"));
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };

  return (
    <button type="button" aria-label={`theme: ${theme}`} onClick={flip}>
      {theme}
    </button>
  );
}

/** Fixed bar. White text with difference blending, so it reads over anything. */
export function Header() {
  const path = usePathname();
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-2.5 pt-5 text-white mix-blend-difference">
      <div className="grid grid-cols-12 gap-x-5">
        <Link href="/" className="col-span-5 lg:col-span-2">
          fazal singh
        </Link>
        <nav
          aria-label="Main navigation"
          className="col-span-7 flex justify-end gap-x-1.5 lg:col-span-2 lg:col-start-6 lg:justify-start"
        >
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              aria-current={path === page.href ? "page" : undefined}
              className="aria-[current=page]:opacity-55"
            >
              {page.label},
            </Link>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            resume<span className="out">&#8599;&#xFE0E;</span>
          </a>
        </nav>
        <div className="col-span-5 col-start-8 hidden justify-end gap-x-3 whitespace-nowrap lg:flex">
          <Clock />
          <span>
            sound: <SoundToggle />
          </span>
          <span>
            theme: <ThemeToggle />
          </span>
        </div>
      </div>
    </header>
  );
}
