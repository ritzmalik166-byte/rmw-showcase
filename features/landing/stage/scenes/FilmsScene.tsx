"use client";

import { useRef, useState } from "react";
import { ProjectVideo } from "../../components/ProjectVideo";
import { films } from "../../data/landing";
import { Caption } from "../../motion/Caption";
import { masks } from "../../motion/masks";
import { setMediaActive } from "../../motion/media";
import { between, clamp01, smooth, useScene } from "../../motion/useScene";

const TITLE = "Selected work";

/** Nine films on one screen. Each cuts through the last with its own shape. */
export function FilmsScene() {
  const root = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useScene(root, (section) => {
    const frames = [...section.querySelectorAll<HTMLElement>("[data-film]")];
    const halves = [...section.querySelectorAll<HTMLElement>("[data-half]")];
    return (progress) => {
      const position = progress * (frames.length + 0.4);
      const split = smooth(between(position, 0.1, 0.9));
      halves.forEach((half, i) => {
        half.style.transform = `translateX(${(i ? -1 : 1) * split * 115}%) skewX(${split * (i ? 18 : -18)}deg)`;
      });
      frames.forEach((frame, i) => {
        // Reveal in the first 60% of a film's turn, then hold it still to be watched.
        const reveal = clamp01((position - i - 0.1) / 0.6);
        const covered = position - i - 1.1 >= 0.6;
        const next = clamp01((position - i - 1.1) / 0.6);
        frame.style.visibility = reveal > 0 && !covered ? "visible" : "hidden";
        frame.style.clipPath = reveal === 1 ? "none" : masks[i % masks.length](reveal);
        frame.style.filter = next ? `saturate(${1 - next}) brightness(${1 - next * 0.6})` : "";
        setMediaActive(frame, reveal > 0 && !covered);
      });
      setCurrent(Math.min(frames.length - 1, Math.max(0, Math.floor(position - 0.35))));
    };
  });

  return (
    <section ref={root} id="work" data-scene="films" className="relative text-paper" style={{ height: `${films.length * 115 + 100}svh` }}>
      <div className="backdrop bg-plum" />
      <div className="stage grid place-items-center">
        <h2 className="sr-only">{TITLE}</h2>
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center overflow-hidden text-[13.5vw] leading-none tracking-[-0.05em] whitespace-nowrap uppercase">
          <span data-half className="col-start-1 row-start-1 [clip-path:inset(-20%_0_50%_0)]">{TITLE}</span>
          <span data-half className="col-start-1 row-start-1 [clip-path:inset(50%_0_-20%_0)]">{TITLE}</span>
        </div>
        <div className="relative aspect-video w-[min(100vw,calc((100svh-150px)*16/9),92vw)] max-md:w-screen">
          {films.map((film) => (
            <div key={film.src} data-film data-media-active="false" className="invisible absolute inset-0 overflow-hidden bg-ink">
              <ProjectVideo video={film} />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="label absolute inset-x-5 bottom-5 max-md:right-20 flex items-end justify-between gap-6">
          <Caption text={films[current].caption} />
          <span className="shrink-0 whitespace-nowrap tabular-nums">{String(current + 1).padStart(2, "0")} / {String(films.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}
