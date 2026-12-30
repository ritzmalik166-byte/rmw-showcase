"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useEffect, useRef, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type SceneSetup = (root: HTMLElement) => (progress: number) => void;

/**
 * Runs `render(progress)` as a tall section scrolls past its sticky stage.
 * Setup runs again on resize, so it may measure the page.
 */
export function useScene(ref: RefObject<HTMLElement | null>, setup: SceneSetup) {
  const latest = useRef(setup);

  useBrowserLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let render = latest.current(root);
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => render(self.progress),
      onRefresh: (self) => {
        render = latest.current(root);
        render(self.progress);
      },
    });
    render(trigger.progress);
    return () => trigger.kill();
  }, [ref]);
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** Progress of `p` between two points, from 0 to 1. */
export const between = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));
export const smooth = (n: number) => n * n * (3 - 2 * n);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
