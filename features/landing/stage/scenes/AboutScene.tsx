"use client";

import { Fragment, useRef } from "react";
import { HoverText } from "../../motion/HoverText";
import { between, smooth, useScene } from "../../motion/useScene";

const PARAGRAPHS = [
  "We shape how brands think, feel, look, talk, and engage, ensuring every touchpoint delivers a seamless and memorable experience. Our strategic, creative, and digital expertise breathes life into brands, giving them a distinctive voice and identity.",
  "While some play it safe, we push boundaries. We believe in bold ideas, game-changing strategies, and fearless creativity. If you have the passion, curiosity, and drive, we’re here to make the impossible possible. 4:DESIGN is a branding agency for visionaries—those who believe branding can transform businesses, redefine industries, shift perceptions, and influence behaviors. Let’s build something extraordinary together.",
];

/** Tall type ripples like an equaliser while ink bars slide off the copy. */
export function AboutScene() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (section) => {
    const letters = [...section.querySelectorAll<HTMLElement>("[data-letter]")];
    const words = [...section.querySelectorAll<HTMLElement>("[data-redacted]")];
    return (progress) => {
      letters.forEach((letter, i) => {
        const wave = Math.sin(progress * Math.PI * 3 - i * 0.75) * 0.5 + 0.5;
        letter.style.transform = `scaleY(${(0.45 + wave * 1.25).toFixed(3)})`;
      });
      const head = between(progress, 0.05, 0.82) * (words.length + 14);
      words.forEach((word, i) => {
        word.style.setProperty("--ink", (1 - smooth(between(head, i, i + 14))).toFixed(3));
      });
    };
  });

  return (
    <section ref={root} id="about" data-scene="about" className="relative h-[320svh]">
      <div className="backdrop bg-paper" />
      <div className="stage px-5 pt-[88px] pb-8">
        <h2 data-hover className="[--lift:0] flex h-[34svh] items-end text-[clamp(4rem,19vw,24rem)] leading-[0.74] tracking-[-0.05em] uppercase">
          <span className="sr-only">Brands</span>
          {[..."Brands"].map((letter, i) => (
            <span key={i} data-letter aria-hidden="true" className="hover-char origin-bottom">{letter}</span>
          ))}
        </h2>
        <p data-hover className="mt-8 text-[clamp(1.1rem,1.68vw,32px)] leading-none tracking-[-0.03em] uppercase"><HoverText text="Think, feel, look, talk" /></p>
        <div className="mt-6 grid max-w-[900px] gap-4 text-[clamp(0.9rem,1.25vw,1.4rem)] leading-[1.35] font-medium tracking-[-0.01em] md:absolute md:right-10 md:bottom-10 md:w-[52vw]">
          {PARAGRAPHS.map((text) => (
            <p key={text} data-hover>
              {text.split(" ").map((word, i) => (
                <Fragment key={i}>
                  <span
                    data-redacted
                    className="hover-char relative after:absolute after:-inset-x-[0.16em] after:inset-y-[0.1em] after:origin-right after:scale-x-[var(--ink,1)] after:bg-ink"
                  >
                    {word}
                  </span>{" "}
                </Fragment>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
