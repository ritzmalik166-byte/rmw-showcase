"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { brand, navigation } from "../data/landing";
import { scroll } from "../motion/scroll";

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
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 focus-within:translate-y-0 motion-reduce:transition-none ${
          open ? "text-ink" : `text-white mix-blend-difference ${hidden ? "-translate-y-full" : ""}`
        }`}
      >
        <div className="label relative flex h-[61px] items-center justify-between px-5">
          {/* A plain link, because Barba runs the transition for links within the page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href={HOME} aria-label={`${brand.name} home`} onClick={() => setOpen(false)}>
            <Image src="/images/logo.png" alt="" width={94} height={21} unoptimized preload className={open ? "brightness-0" : "brightness-0 invert"} />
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

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            aria-label="Main"
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-tangerine px-5 pt-20 pb-10 text-ink"
            initial={{ clipPath: "circle(0% at calc(100% - 45px) 30px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 45px) 30px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 45px) 30px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {navigation.map((item, i) => (
              <div key={item.href} className="[perspective:800px]">
                <motion.a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block w-fit origin-bottom-left py-1 text-[clamp(3rem,10vw,10rem)] leading-[0.95] tracking-[-0.045em] uppercase"
                  initial={{ rotateX: 95 }}
                  animate={{ rotateX: 0 }}
                  whileHover={{ skewX: -12, x: 28 }}
                  transition={{ delay: 0.12 + i * 0.06, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {item.label}
                </motion.a>
              </div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
