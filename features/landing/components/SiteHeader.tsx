"use client";

import { AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { brand } from "../data/landing";
import { scroll } from "../motion/scroll";
import { MenuPanel } from "./MenuPanel";

const HOME = "/#top";

/** Fixed bar that leaves while scrolling down and returns while scrolling up. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 4) return;
      setHidden(y > last && y > 60);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    scroll.lenis?.stop();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      scroll.lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Blending with the page keeps the bar readable over light and dark scenes. */}
      <header
        className={`fixed inset-x-0 top-0 z-50 text-white transition-transform duration-500 focus-within:translate-y-0 motion-reduce:transition-none ${
          open ? "" : `mix-blend-difference ${hidden ? "-translate-y-full" : ""}`
        }`}
      >
        <div className="label relative flex h-[61px] items-center justify-between px-5">
          {/* A plain link, because Barba runs the transition for links within the page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href={HOME} aria-label="RMWShowcase home" onClick={() => setOpen(false)}>
            <Image src="/images/rmw-showcase.svg" alt="" width={176} height={18} unoptimized preload className="brightness-0 invert" />
          </a>
          <span className="absolute left-[25.67%] hidden md:block">{brand.role}</span>
          <span className="absolute left-[58.29%] hidden md:block">{brand.location}</span>
          <button
            type="button"
            className="-m-3 cursor-pointer p-3 uppercase"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <AnimatePresence>{open && <MenuPanel onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
