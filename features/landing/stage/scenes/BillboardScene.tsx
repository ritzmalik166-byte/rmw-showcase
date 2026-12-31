"use client";

import { useRef, useState } from "react";
import { hoardings } from "../../data/landing";
import { Caption } from "../../motion/Caption";
import { useNear } from "../../motion/useNear";
import { clamp01, smooth, useScene } from "../../motion/useScene";

const SLATS = 14;

/** A tri-vision billboard: turning slats, each with a slice of every hoarding on its four sides. */
export function BillboardScene() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);
  const [current, setCurrent] = useState(0);

  useScene(root, (section) => {
    const slats = [...section.querySelectorAll<HTMLElement>("[data-slat]")];
    const board = section.querySelector<HTMLElement>("[data-board]")!;
    return (progress) => {
      const position = clamp01((progress - 0.06) / 0.86) * (hoardings.length - 1);
      const side = Math.min(hoardings.length - 2, Math.floor(position));
      const local = clamp01((position - side - 0.2) / 0.6);
      slats.forEach((slat, i) => {
        const order = (side % 2 ? SLATS - 1 - i : i) / (SLATS - 1);
        const turn = smooth(clamp01((local - order * 0.5) / 0.5));
        slat.style.transform = `translateZ(calc(var(--depth) * -1)) rotateY(${(-90 * (side + turn)).toFixed(2)}deg)`;
      });
      board.style.transform = `rotateY(${(14 - progress * 28).toFixed(2)}deg) rotateX(${(5 - progress * 8).toFixed(2)}deg)`;
      setCurrent(Math.round(position));
    };
  });

  return (
    <section ref={root} id="outdoor" data-scene="billboard" className="relative h-[460svh]">
      <div className="backdrop bg-paper" />
      <div className="stage grid place-items-center [perspective:1600px]">
        <div className="w-[min(88vw,calc((100svh-220px)*1.504))] [container-type:inline-size] [transform-style:preserve-3d]" data-board>
          <div className="flex aspect-[1229/817] [transform-style:preserve-3d]" style={{ "--depth": `${50 / SLATS}cqw` } as React.CSSProperties}>
            {Array.from({ length: SLATS }, (_, i) => (
              <div key={i} data-slat aria-hidden="true" className="relative h-full flex-1 [transform-style:preserve-3d]">
                {hoardings.map((item, side) => (
                  <div
                    key={item.src}
                    className="absolute inset-y-0 -inset-x-px [backface-visibility:hidden]"
                    style={{
                      transform: `rotateY(${side * 90}deg) translateZ(var(--depth))`,
                      backgroundImage: near ? `url("${item.src}")` : undefined,
                      backgroundSize: `${SLATS * 100}% 100%`,
                      backgroundPosition: `${(i / (SLATS - 1)) * 100}% 0`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <ul className="sr-only">{hoardings.map((item) => <li key={item.src}>{item.caption}. {item.alt}</li>)}</ul>
        <div aria-hidden="true" className="label absolute inset-x-5 bottom-5 max-md:right-20 flex items-end justify-between gap-6">
          <Caption text={hoardings[current].caption} />
          <span>Outdoor</span>
        </div>
      </div>
    </section>
  );
}
