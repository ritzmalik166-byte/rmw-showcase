"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { ProjectVideo } from "../../components/ProjectVideo";
import { brand, headlineReel, showreel } from "../../data/landing";
import { aperture } from "../../motion/masks";
import { setMediaActive } from "../../motion/media";
import { between, mix, smooth, useScene, type SceneSetup } from "../../motion/useScene";
import { easeStop, getStops, isNarrow, mixPlacement } from "../model";

const INTRO =
  "4:DESIGN is a branding agency in New Delhi, working with clients across Delhi NCR, India and abroad. For 20+ years we have built brands for hotels, restaurants, real estate developers and consumer companies. We take a brand from strategy and naming to logo and identity design, packaging design, spaces, film and digital.";

/** Letters are separate so the opening aperture can push each one out of its way. */
const Letters = ({ text }: { text: string }) =>
  text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((letter, j) => (
          <span key={j} data-push className="hover-char will-change-transform">{letter}</span>
        ))}
      </span>
    </Fragment>
  ));

/** The aperture opens onto a film that then stays fixed behind the page. */
const setupHero: SceneSetup = (root) => {
  const film = document.querySelector<HTMLElement>("#showreel");
  const [from, to] = getStops("hero", isNarrow());
  const width = window.innerWidth;
  const height = window.innerHeight;
  const stage = root.querySelector<HTMLElement>(".stage")!.getBoundingClientRect();
  const parts = [...root.querySelectorAll<HTMLElement>("[data-push]")].map((element, i) => {
    element.style.transform = "";
    const box = element.getBoundingClientRect();
    return { element, x: box.left + box.width / 2, y: box.top - stage.top + box.height / 2, reach: box.width / 2, spin: i % 2 ? 1 : -1 };
  });

  return (progress) => {
    const t = easeStop(progress);
    const place = mixPlacement(from, to, t);
    const x = place.x * width;
    const y = place.y * height;
    const unit = (place.size * Math.min(width, height)) / 2;
    if (film) film.style.clipPath = aperture(x, y, unit * mix(0.45, 0.82, place.open), place.turn[2]);

    const edge = unit * 1.12;
    for (const part of parts) {
      const dx = part.x - x;
      const dy = part.y - y;
      const distance = Math.hypot(dx, dy) || 1;
      const push = Math.max(0, edge + part.reach - distance) * between(progress, 0, 0.12);
      part.element.style.transform = push
        ? `translate(${((dx / distance) * push).toFixed(1)}px,${((dy / distance) * push).toFixed(1)}px) rotate(${(part.spin * Math.min(push * 0.25, 120)).toFixed(1)}deg)`
        : "";
    }
  };
};

/** Words rack into focus one after another, like a lens finding its subject. */
const setupIntro: SceneSetup = (root) => {
  const words = [...root.querySelectorAll<HTMLElement>("[data-word]")];
  const shade = root.querySelector<HTMLElement>("[data-shade]")!;
  return (progress) => {
    shade.style.opacity = String(between(progress, 0, 0.15) * 0.76);
    const head = between(progress, 0.05, 0.8) * (words.length + 10);
    words.forEach((word, i) => {
      const focus = smooth(between(head, i, i + 10));
      word.style.filter = focus === 1 ? "" : `blur(${((1 - focus) * 14).toFixed(1)}px)`;
      word.style.opacity = focus.toFixed(2);
      word.style.letterSpacing = `${((1 - focus) * 0.25 - 0.02).toFixed(3)}em`;
    });
  };
};

/** The film only plays while this part of the page can show it. */
const setupFilm: SceneSetup = () => {
  const film = document.querySelector<HTMLElement>("#showreel");
  return () => {
    if (!film) return;
    const work = document.querySelector("#work")!.getBoundingClientRect();
    const covered = work.top <= 0;
    film.style.visibility = covered ? "hidden" : "visible";
    setMediaActive(film, !covered);
  };
};

export function OpeningScene() {
  const hero = useRef<HTMLElement>(null);
  const intro = useRef<HTMLElement>(null);
  const work = useRef<HTMLDivElement>(null);
  useScene(hero, setupHero);
  useScene(intro, setupIntro);
  useScene(work, setupFilm);

  return (
    <div ref={work} id="top">
      <div id="showreel" className="fixed inset-0 z-0 h-[100lvh] overflow-hidden bg-ink [clip-path:circle(0)]">
        <ProjectVideo video={showreel} />
      </div>

      <section ref={hero} data-scene="hero" className="relative h-[280svh]">
        <div className="stage flex flex-col justify-between px-5 pt-[150px] pb-5 md:pt-[24svh]">
          <Image
            data-push
            src="/images/award-badge.webp"
            alt="International Property Awards accredited agency"
            width={292}
            height={77}
            unoptimized
            preload
            className="absolute top-[86px] right-0 max-md:top-20 max-md:w-52"
          />
          <h1 className="text-[clamp(2.25rem,5vw,96px)] leading-[1.014] tracking-[-0.03em] uppercase">
            <span className="sr-only">Branding agency from New Delhi, working globally.</span>
            <span aria-hidden="true" data-hover>
              <span className="mb-[13px] flex items-center max-sm:flex-wrap">
                <Letters text="Branding" />
                <span data-push className="relative mr-[15px] ml-3 inline-block aspect-video w-[1.714em] overflow-hidden"><ProjectVideo video={headlineReel} /></span>
                <Letters text="agency" />
              </span>
              <span className="block"><Letters text="From New Delhi," /></span>
              <span className="block"><Letters text="working globally." /></span>
            </span>
          </h1>
          <div className="label relative flex justify-between gap-6">
            <p data-push>Ideas can come from anywhere.</p>
            <p data-push className="absolute left-[57.6%] hidden md:block">
              Scroll to view more <span aria-hidden="true" className="-ml-[3px]">↓</span>
            </p>
            <p data-push className="max-md:mr-16">©{brand.year}</p>
          </div>
        </div>
      </section>

      <section ref={intro} data-scene="intro" className="relative h-[260svh]">
        <div className="stage flex items-center px-5 text-white md:px-[8vw]">
          <div data-shade className="absolute inset-0 -z-10 bg-ink opacity-0" />
          <p data-hover className="max-w-[24em] [--hover-color:#7fa6ff] text-[clamp(1.35rem,3vw,3.4rem)] leading-[1.18] tracking-[-0.02em]">
            {INTRO.split(" ").map((word, i) => (
              <Fragment key={i}><span data-word className="hover-char opacity-0">{word}</span>{" "}</Fragment>
            ))}
          </p>
        </div>
      </section>
    </div>
  );
}
