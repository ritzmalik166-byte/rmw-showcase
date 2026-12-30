"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect } from "react";
import { scroll } from "./scroll";

gsap.registerPlugin(ScrollTrigger);

/** Runs Lenis and ScrollTrigger on one clock, and draws the scroll progress line. */
export function SmoothScroll() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.0005 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.055, wheelMultiplier: 0.9, syncTouch: false });
    const tick = (time: number) => lenis.raf(time * 1000);
    scroll.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      scroll.lenis = null;
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed top-1/2 right-2 z-30 h-[22vh] w-[2px] -translate-y-1/2 bg-white/30 mix-blend-difference">
      <motion.div className="size-full origin-top bg-white" style={{ scaleY }} />
    </div>
  );
}
