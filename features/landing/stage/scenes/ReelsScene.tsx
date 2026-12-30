"use client";

import { useRef, useState } from "react";
import { ProjectVideo } from "../../components/ProjectVideo";
import { reels } from "../../data/landing";
import { Caption } from "../../motion/Caption";
import { setMediaActive } from "../../motion/media";
import { useScene } from "../../motion/useScene";

const STEP = 52;

/** Portrait films climb a spiral staircase around the 3D model. */
export function ReelsScene() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useScene(root, (section) => {
    const cards = [...section.querySelectorAll<HTMLElement>("[data-reel]")];
    const width = cards[0].offsetWidth;
    const height = cards[0].offsetHeight;
    const radius = width * 1.45;
    return (progress) => {
      const position = progress * (cards.length - 1);
      cards.forEach((card, i) => {
        const offset = i - position;
        const angle = offset * STEP;
        const near = Math.abs(offset);
        card.style.transform = `translateY(${(offset * height * 0.3).toFixed(1)}px) translateZ(${-radius}px) rotateY(${angle.toFixed(2)}deg) translateZ(${radius}px)`;
        card.style.visibility = near < 3.4 ? "visible" : "hidden";
        card.style.filter = `brightness(${Math.max(0.25, 1 - near * 0.38).toFixed(2)})`;
        // At most three films stream at once.
        setMediaActive(card, near < 1.3);
      });
      setCurrent(Math.round(position));
    };
  });

  return (
    <section ref={root} id="reels" data-scene="reels" className="relative text-paper" style={{ height: `${reels.length * 75}svh` }}>
      <div className="backdrop bg-navy" />
      <div className="stage grid place-items-center [perspective:1400px]">
        <div className="relative aspect-[9/16] h-[min(66svh,110vw)] [transform-style:preserve-3d]">
          {reels.map((reel) => (
            <div key={reel.src} data-reel data-media-active="false" className="invisible absolute inset-0 overflow-hidden bg-navy">
              <ProjectVideo video={reel} />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="label absolute inset-x-5 bottom-5 max-md:right-20 flex items-end justify-between gap-6">
          <Caption text={reels[current].caption} />
          <span className="shrink-0 whitespace-nowrap tabular-nums">{String(current + 1).padStart(2, "0")} / {String(reels.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}
