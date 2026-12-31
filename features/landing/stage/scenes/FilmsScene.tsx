"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { ProjectVideo } from "../../components/ProjectVideo";
import { films } from "../../data/landing";
import { Caption } from "../../motion/Caption";
import { cuts } from "../../motion/cuts";
import { HoverText } from "../../motion/HoverText";
import { setMediaActive } from "../../motion/media";
import { useNear } from "../../motion/useNear";
import { between, clamp01, mix, smooth, useScene } from "../../motion/useScene";
import { CUT_END, CUT_START, filmTurn } from "../model";

const TITLE = "Selected work";
// "AI film" says little on its own, so those films go by their subject.
const titles = films.map((film) => {
  const [name, detail] = film.caption.split(" - ");
  return /^ai film$/i.test(name) && detail ? detail : name;
});

/** The first film switches on like an old television: a bright line, then the picture. */
function powerOn(p: number) {
  const wide = smooth(between(p, 0, 0.45));
  const tall = smooth(between(p, 0.4, 1));
  return `inset(${(49.6 * (1 - tall)).toFixed(2)}% ${(50 * (1 - wide)).toFixed(2)}%)`;
}

/** Copies a film's current picture, upright, or its poster until the video is ready. */
function capture(target: HTMLCanvasElement, index: number, videos: HTMLVideoElement[], posters: HTMLImageElement[]) {
  const video = videos[index];
  const poster = posters[index];
  const source = video.readyState >= 2 ? video : poster.naturalWidth ? poster : null;
  const pen = target.getContext("2d");
  if (!pen || !source) return;
  const { width, height } = target;
  pen.save();
  if (films[index].rotate) {
    pen.translate(width / 2, height / 2);
    pen.rotate(-Math.PI / 2);
    pen.drawImage(source, -height / 2, -width / 2, height, width);
  } else {
    pen.drawImage(source, 0, 0, width, height);
  }
  pen.restore();
}

/** One screen, many films. Light, glass, water, fire and ink turn each one into the next. */
export function FilmsScene() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);
  const live = useRef({ from: -1, to: 0, cut: 0, near: false });
  const [current, setCurrent] = useState(0);

  useScene(root, (section) => {
    const pick = (name: string) => [...section.querySelectorAll<HTMLElement>(`[data-${name}]`)];
    const frames = pick("film");
    const halves = pick("half");
    const ticks = pick("tick");
    const names = pick("name");
    const [screen] = pick("screen");
    const [ribbon] = pick("ribbon");
    const [shade] = pick("shade");
    const [glow] = pick("glow");
    const [overlay] = pick("overlay");
    // Centre of each title along the ribbon, so the current one can sit mid-screen.
    const centres = names.map((name) => name.offsetLeft + name.offsetWidth / 2);

    return (progress) => {
      const position = filmTurn(progress);
      const index = Math.min(frames.length - 1, Math.max(0, Math.floor(position - CUT_START)));
      const cut = clamp01((position - index - CUT_START) / (CUT_END - CUT_START));
      const cutting = index > 0 && cut > 0 && cut < 1;

      const split = smooth(between(position, CUT_START, 0.9));
      halves.forEach((half, i) => {
        half.style.transform = `translateX(${(i ? -1 : 1) * split * 115}%) skewX(${split * (i ? 18 : -18)}deg)`;
      });

      frames.forEach((frame, i) => {
        const shown = i === index ? cut > 0 : i === index - 1 && cut < 1;
        frame.style.visibility = shown ? "visible" : "hidden";
        // Start the next film a little early, so it is already moving when the cut begins.
        setMediaActive(frame, shown || (i === index + 1 && position - i > CUT_START - 0.22));
      });
      frames[0].style.clipPath = index === 0 && cut < 1 ? powerOn(cut) : "none";

      // The whole screen swings and pulls back during a cut, then settles.
      const swing = Math.sin(cut * Math.PI);
      const side = index % 2 ? 1 : -1;
      const entry = index === 0 ? mix(0.55, 1, smooth(cut)) : 1;
      screen.style.transform = `rotateY(${(swing * 5 * side).toFixed(2)}deg) rotateX(${(swing * -3).toFixed(2)}deg) scale(${(entry * (1 - swing * 0.04)).toFixed(4)})`;
      overlay.style.visibility = cutting ? "visible" : "hidden";

      const slide = index === 0 ? 0 : index - 1 + smooth(cut);
      const low = Math.floor(slide);
      const middle = mix(centres[low], centres[Math.min(centres.length - 1, low + 1)], slide - low);
      ribbon.style.transform = `translateX(${(window.innerWidth / 2 - middle).toFixed(1)}px)`;
      ribbon.style.opacity = shade.style.opacity = String(between(position, 0.5, 0.9));
      glow.style.opacity = String(between(position, 0.2, 0.8) * 0.85);
      ticks.forEach((tick, i) => {
        tick.style.transform = `scaleX(${clamp01(position - i - CUT_START).toFixed(3)})`;
      });

      const box = section.getBoundingClientRect();
      live.current = { from: index - 1, to: index, cut: cutting ? cut : 0, near: box.top < window.innerHeight && box.bottom > 0 };
      setCurrent(cut > 0.5 || index === 0 ? index : index - 1);
    };
  });

  useEffect(() => {
    const section = root.current;
    if (!section || !near) return;
    const overlay = section.querySelector<HTMLCanvasElement>("[data-overlay]")!;
    const glow = section.querySelector<HTMLCanvasElement>("[data-glow]")!;
    const pen = overlay.getContext("2d");
    const glowPen = glow.getContext("2d");
    const videos = [...section.querySelectorAll("video")];
    const posters = films.map((film) => Object.assign(new Image(), { src: film.poster }));
    const from = document.createElement("canvas");
    const to = document.createElement("canvas");
    const small = document.createElement("canvas");
    small.width = glow.width;
    small.height = glow.height;

    const measure = () => {
      const width = Math.min(1040, Math.round(overlay.clientWidth * Math.min(window.devicePixelRatio, 1.5)));
      for (const canvas of [overlay, from, to]) {
        canvas.width = width;
        canvas.height = Math.round((width * 9) / 16);
      }
    };
    measure();

    let tick = 0;
    const draw = (time: number) => {
      const state = live.current;
      if (!state.near || !pen || !glowPen || document.hidden) return;
      if (state.cut > 0) {
        capture(from, state.from, videos, posters);
        capture(to, state.to, videos, posters);
        cuts[state.from % cuts.length](pen, from, to, overlay.width, overlay.height, state.cut, time);
      }
      // The room takes its light from the film. A few updates a second are enough for a blur.
      if (++tick % 8 === 0) {
        capture(small, state.cut > 0 && state.cut < 0.5 ? state.from : state.to, videos, posters);
        glowPen.globalAlpha = 0.2;
        glowPen.drawImage(small, 0, 0);
      }
    };
    gsap.ticker.add(draw);
    window.addEventListener("resize", measure);
    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", measure);
    };
  }, [near]);

  return (
    <section ref={root} id="work" data-scene="films" className="relative text-paper" style={{ height: `${films.length * 165 + 100}svh` }}>
      {/* Sticky at the backdrop level: the 3D leaves sit between this light and the screen. */}
      <div className="backdrop bg-navy">
        <div className="sticky top-0 h-svh overflow-clip">
          <canvas data-glow width={24} height={14} className="absolute -inset-[12%] size-[124%] opacity-0 blur-[28px] saturate-150" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#0c143c_92%)]" />
        </div>
      </div>

      <div className="stage grid place-items-center [perspective:1500px]">
        <h2 className="sr-only">{TITLE}</h2>
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center overflow-hidden text-[13.5vw] leading-none tracking-[-0.05em] whitespace-nowrap uppercase">
          <span data-half className="col-start-1 row-start-1 [clip-path:inset(-20%_0_50%_0)]">{TITLE}</span>
          <span data-half className="col-start-1 row-start-1 [clip-path:inset(50%_0_-20%_0)]">{TITLE}</span>
        </div>

        {/* Shade between the bright leaves and the title. */}
        <div data-shade aria-hidden="true" className="absolute inset-x-0 top-0 h-[46svh] bg-linear-to-b from-navy via-navy/85 to-transparent opacity-0" />
        <div
          data-ribbon
          data-hover
          aria-hidden="true"
          className="absolute top-[64px] left-0 flex w-max gap-[14vw] text-[clamp(2.75rem,11svh,8rem)] leading-none tracking-[-0.045em] whitespace-nowrap uppercase opacity-0 [--hover-color:var(--color-sky)] max-md:top-[17svh] max-md:text-[8vw]"
        >
          {titles.map((title, i) => (
            <span key={films[i].src} data-name className={`transition-colors duration-500 ${i === current ? "text-paper" : "text-ice/20"}`}><HoverText text={title} /></span>
          ))}
        </div>

        <div data-screen className="relative aspect-video w-[min(82vw,calc((100svh-270px)*16/9))] will-change-transform [transform-style:preserve-3d] max-md:w-screen md:mt-[5svh]">
          {films.map((film) => (
            <div key={film.src} data-film data-media-active="false" className="invisible absolute inset-0 overflow-hidden bg-navy">
              <ProjectVideo video={film} />
            </div>
          ))}
          <canvas data-overlay aria-hidden="true" className="invisible absolute inset-0 size-full" />
        </div>

        <div aria-hidden="true" className="label absolute right-24 bottom-5 left-5 grid gap-4">
          <div className="flex items-end justify-between gap-6">
            <Caption text={films[current].caption} />
            <span className="shrink-0 whitespace-nowrap tabular-nums">{String(current + 1).padStart(2, "0")} / {String(films.length).padStart(2, "0")}</span>
          </div>
          <div className="flex gap-1.5">
            {films.map((film) => (
              <span key={film.src} className="h-0.5 flex-1 bg-ice/20"><span data-tick className="block size-full origin-left scale-x-0 bg-sky" /></span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
