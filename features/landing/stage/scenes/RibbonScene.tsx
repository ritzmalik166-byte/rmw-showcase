"use client";

import Image from "next/image";
import { useRef } from "react";
import { posters } from "../../data/landing";
import { useNear } from "../../motion/useNear";
import { mix, useScene } from "../../motion/useScene";

/** Posters travel along a wave, leaning into its slope like cloth pulled over a line. */
export function RibbonScene() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useScene(root, (section) => {
    const view = window.innerWidth;
    const lift = window.innerHeight * 0.13;
    const gap = Math.max(28, view * 0.035);
    let cursor = 0;
    const cards = [...section.querySelectorAll<HTMLElement>("[data-poster]")].map((element) => {
      const width = element.offsetWidth;
      const card = { element, width, start: cursor };
      cursor += width + gap;
      return card;
    });
    return (progress) => {
      const shift = mix(view * 0.55, view * 0.4 - cursor, progress);
      cards.forEach(({ element, width, start }) => {
        const x = start + shift;
        const phase = ((x + width / 2) / view) * Math.PI * 1.5 + progress * Math.PI * 2;
        const slope = Math.cos(phase);
        const hidden = x > view * 1.2 || x + width < view * -0.2;
        element.style.visibility = hidden ? "hidden" : "visible";
        element.style.transform = `translate3d(${x.toFixed(1)}px,calc(-50% + ${(Math.sin(phase) * lift).toFixed(1)}px),0) rotate(${(slope * 9).toFixed(2)}deg) rotateY(${(slope * -38).toFixed(2)}deg) skewY(${(slope * 5).toFixed(2)}deg)`;
      });
    };
  });

  return (
    <section ref={root} id="posters" data-scene="ribbon" className="relative h-[480svh]">
      <div className="backdrop bg-paper" />
      <div className="stage [perspective:1300px]">
        {posters.map((item) => (
          <figure
            key={item.src}
            data-poster
            className="invisible absolute top-1/2 left-0 h-[min(54svh,120vw)] will-change-transform"
            style={{ aspectRatio: `${item.width} / ${item.height}` }}
          >
            <Image src={item.src} alt={item.alt} width={item.width} height={item.height} quality={90} loading={near ? "eager" : "lazy"} sizes="(min-width: 768px) 40vw, 80vw" className="size-full" />
            <figcaption className="caption mt-3 truncate leading-[1.4]">{item.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
