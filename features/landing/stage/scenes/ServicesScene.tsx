"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { industries, services } from "../../data/landing";
import { HoverText } from "../../motion/HoverText";
import { useScene } from "../../motion/useScene";

const items = [...services, ...industries];
const STEP = 26;

/** Service names sit on a drum that rolls with the scroll. */
export function ServicesScene() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useScene(root, (section) => {
    const names = [...section.querySelectorAll<HTMLElement>("[data-name]")];
    const radius = (names[0].offsetHeight * 1.08) / Math.tan((STEP * Math.PI) / 180);
    return (progress) => {
      // Pause on each name rather than rolling at a constant speed.
      const raw = progress * (names.length - 1);
      const whole = Math.floor(raw);
      const part = raw - whole;
      const position = whole + (part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2);
      names.forEach((name, i) => {
        const offset = i - position;
        const near = Math.abs(offset);
        name.style.transform = `translateY(-50%) translateZ(${-radius}px) rotateX(${(-offset * STEP).toFixed(2)}deg) translateZ(${radius}px)`;
        name.style.visibility = near < 3.2 ? "visible" : "hidden";
        name.style.opacity = near < 0.5 ? "1" : "0.28";
      });
      setCurrent(Math.round(position));
    };
  });

  return (
    <section ref={root} id="services" data-scene="services" className="relative text-paper" style={{ height: `${items.length * 65 + 60}svh` }}>
      <div className="backdrop bg-navy" />
      <div className="stage">
        <h2 className="label absolute top-[88px] left-5">What we do</h2>
        <dl className="sr-only">
          {items.map((item) => (
            <div key={item.title}><dt>{item.title}</dt><dd>{item.detail}</dd></div>
          ))}
        </dl>
        <div aria-hidden="true" className="absolute inset-x-5 top-1/2 [perspective:1100px] [transform-style:preserve-3d]">
          {items.map((item) => (
            <p key={item.title} data-name data-hover className="[--hover-color:var(--color-sky)] absolute left-0 text-[clamp(2.3rem,8.4vw,10rem)] leading-none tracking-[-0.045em] whitespace-nowrap [backface-visibility:hidden]">
              <HoverText text={item.title} />
            </p>
          ))}
        </div>
        <div aria-hidden="true" className="absolute right-20 bottom-8 left-5 md:right-5 md:bottom-10 md:left-auto md:w-[402px] md:pr-14">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current}
              data-hover
              className="copy [--hover-color:var(--color-sky)]"
              initial={{ clipPath: "polygon(0% 0%, 0% 0%, -30% 100%, -30% 100%)" }}
              animate={{ clipPath: "polygon(0% 0%, 130% 0%, 100% 100%, -30% 100%)" }}
              exit={{ clipPath: "polygon(130% 0%, 130% 0%, 100% 100%, 100% 100%)" }}
              transition={{ duration: 0.32, ease: [0.7, 0, 0.2, 1] }}
            >
              <HoverText text={items[current].detail} by="word" />
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
