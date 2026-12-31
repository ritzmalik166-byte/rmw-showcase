"use client";

import { gsap } from "gsap";
import { useEffect } from "react";
import { navigation } from "../data/landing";
import { modelReady, pageReady } from "./loading";
import { curtain } from "./masks";
import { jumpTo, scroll } from "./scroll";

// Barba normally swaps the whole page, which would remove HTML that React owns. Here its
// wrapper is only the curtain below, so it runs links, history and transitions safely.
const label = (text: string) => `<div data-barba="container" data-barba-namespace="home"><span>${text}</span></div>`;

let started = false;

async function start() {
  if (started) return;
  started = true;
  // Barba reads browser globals as it loads, so it cannot be imported on the server.
  const { default: barba } = await import("@barba/core");

  const layer = document.querySelector<HTMLElement>("#curtain")!;
  const state = { open: 0 };
  const draw = () => {
    layer.style.clipPath = curtain(state.open);
  };
  const move = (open: number, duration: number) => {
    layer.style.visibility = "visible";
    return gsap
      .to(state, { open, duration, ease: "power3.inOut", onUpdate: draw })
      .then(() => {
        if (open === 1) layer.style.visibility = "hidden";
      });
  };

  barba.init({
    prefetchIgnore: true,
    preventRunning: true,
    prevent: ({ href }) => !href.includes("#"),
    transitions: [
      {
        // Barba skips `once` on a transition named "self", so the loader needs its own entry.
        name: "loader",
        once: async () => {
          const text = layer.querySelector("span")!;
          let drawn = false;
          void modelReady.promise.then(() => (drawn = true));
          // Count per frame so numbers never skip, and hold at 90 until the 3D model is ready.
          await new Promise<void>((done) => {
            let count = 0;
            const step = () => {
              count = Math.min(drawn ? 100 : 90, count + 1 + Math.sin((count / 100) * Math.PI) * 2.4);
              text.textContent = String(Math.floor(count)).padStart(3, "0");
              if (count < 100) return;
              gsap.ticker.remove(step);
              done();
            };
            gsap.ticker.add(step);
          });
          layer.classList.remove("curtain-loading");
          await move(1, 1);
          pageReady.done();
        },
      },
      {
        name: "self",
        leave: async () => {
          scroll.lenis?.stop();
          state.open = 1;
          await move(0, 0.75);
        },
        enter: async ({ next }) => {
          const { hash } = new URL(next.url.href ?? window.location.href, window.location.href);
          scroll.lenis?.start();
          jumpTo(hash);
          await gsap.fromTo(next.container.firstElementChild, { rotateX: -90 }, { rotateX: 0, duration: 0.45, ease: "back.out(2)" });
          await move(1, 0.95);
        },
      },
    ],
  });

  // Every link stays on this page, so fill Barba's cache and skip the network.
  for (const item of [...navigation, { label: "Home", href: "/#top" }]) {
    const href = new URL(item.href, window.location.href).href;
    const page = { html: `<div data-barba="wrapper">${label(item.label)}</div>`, url: { ...barba.url.parse(href), href } };
    for (const key of [href, item.href]) barba.cache.set(key, Promise.resolve(page), "init", "fulfilled");
  }
}

export function PageTransitions() {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) void start();
  }, []);

  return (
    <div
      id="curtain"
      className="curtain curtain-loading"
      aria-hidden="true"
      data-barba="wrapper"
      // Barba replaces this markup, so React must not track it.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: label("000") }}
    />
  );
}
