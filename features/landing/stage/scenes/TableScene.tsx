"use client";

import Image from "next/image";
import { useRef } from "react";
import { tableWork } from "../../data/landing";
import { useNear } from "../../motion/useNear";
import { between, mix, smooth, useScene } from "../../motion/useScene";

/** A face-down deck, dealt out and turned over as you scroll. */
export function TableScene() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useScene(root, (section) => {
    const table = section.querySelector<HTMLElement>("[data-table]")!;
    const elements = [...table.querySelectorAll<HTMLElement>("[data-card]")];
    elements.forEach((element) => (element.style.transform = "none"));
    const middle = table.getBoundingClientRect();
    const cards = elements.map((element, i) => {
      const box = element.getBoundingClientRect();
      return {
        element,
        caption: element.nextElementSibling as HTMLElement,
        x: middle.left + middle.width / 2 - (box.left + box.width / 2),
        y: middle.top + middle.height / 2 - (box.top + box.height / 2),
        tilt: ((i * 47) % 24) - 12,
      };
    });
    return (progress) => {
      cards.forEach(({ element, caption, x, y, tilt }, i) => {
        const start = 0.08 + i * 0.075;
        const raw = between(progress, start, start + 0.26);
        const dealt = smooth(raw);
        const arc = Math.sin(raw * Math.PI);
        element.style.zIndex = String(raw > 0 ? 20 + i : 10 - i);
        element.style.transform = `translate3d(${(x * (1 - dealt)).toFixed(1)}px,${(y * (1 - dealt) - arc * 60).toFixed(1)}px,${(arc * 260).toFixed(1)}px) rotate(${(mix(tilt, 0, dealt) + arc * 25).toFixed(2)}deg) rotateY(${(180 * (1 - dealt)).toFixed(2)}deg)`;
        caption.style.clipPath = `inset(0 ${(100 - between(progress, start + 0.24, start + 0.32) * 100).toFixed(1)}% 0 0)`;
      });
    };
  });

  return (
    <section ref={root} id="print" data-scene="table" className="relative h-[380svh]">
      <div className="backdrop bg-ice" />
      <div className="stage grid place-items-center px-5 [perspective:1500px]">
        <div
          data-table
          className="relative flex w-[min(100%,calc((100svh-210px)/2.1))] flex-wrap gap-x-4 gap-y-3 [transform-style:preserve-3d] md:w-[min(92%,calc((100svh-190px)*2))]"
        >
          {tableWork.map((item) => (
            // Flex shares follow each image's shape, so a row lines up with nothing cropped.
            <figure key={item.src} className="contents">
              <div className="min-w-[40%] md:min-w-[22%] [transform-style:preserve-3d]" style={{ flex: `${item.width / item.height} 1 0` }}>
                <div data-card className="relative [transform-style:preserve-3d]" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                  <Image src={item.src} alt={item.alt} fill quality={90} loading={near ? "eager" : "lazy"} sizes="(min-width: 768px) 25vw, 50vw" className="[backface-visibility:hidden]" />
                  <div aria-hidden="true" className="absolute inset-0 rotate-y-180 bg-navy [backface-visibility:hidden]">
                    <div className="absolute inset-3 border border-royal" />
                  </div>
                </div>
                <figcaption className="caption mt-2 truncate leading-[1.4]">{item.caption}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
