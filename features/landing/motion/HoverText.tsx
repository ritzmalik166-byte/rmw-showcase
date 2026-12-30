"use client";

import { Fragment, useEffect } from "react";

/** Splits text into letters (or words) that react to the pointer; see TextHover. */
export function HoverText({ text, by = "letter", className = "" }: { text: string; by?: "letter" | "word"; className?: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      {by === "word" ? (
        <span className={`hover-char ${className}`}>{word}</span>
      ) : (
        <span className="inline-block whitespace-nowrap">
          {[...word].map((letter, j) => <span key={j} className={`hover-char ${className}`}>{letter}</span>)}
        </span>
      )}
    </Fragment>
  ));
}

/** Odd letters roll up and even letters roll down when the parent `group` is pointed at. */
export function RollLetter({ letter, up, color }: { letter: string; up: boolean; color: string }) {
  return (
    <span
      className={`relative block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        up ? "group-hover:-translate-y-full group-focus-visible:-translate-y-full" : "group-hover:translate-y-full group-focus-visible:translate-y-full"
      }`}
    >
      {letter}
      <span className={`absolute left-0 ${color} ${up ? "top-full" : "bottom-full"}`}>{letter}</span>
    </span>
  );
}

/**
 * Letters inside [data-hover] swell, lean and change colour around the pointer, like type under
 * water. It only sets `--near` (0 to 1); the look is `.hover-char` in globals.css, which uses the
 * separate translate/rotate/scale properties so that scroll animations keep `transform`.
 */
export function TextHover() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let active = new Set<HTMLElement>();
    let frame = 0;
    let x = -1e4;
    let y = -1e4;

    const update = () => {
      frame = 0;
      const next = new Set<HTMLElement>();
      const values: [HTMLElement, number, number][] = [];
      for (const block of document.querySelectorAll<HTMLElement>("[data-hover]")) {
        const box = block.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(block).fontSize);
        const radius = Math.max(70, size * 1.5);
        if (x < box.left - radius || x > box.right + radius || y < box.top - radius || y > box.bottom + radius) continue;
        for (const letter of block.querySelectorAll<HTMLElement>(".hover-char")) {
          const part = letter.getBoundingClientRect();
          const dx = part.left + part.width / 2 - x;
          const near = 1 - Math.hypot(dx, part.top + part.height / 2 - y) / radius;
          if (near > 0) values.push([letter, near * near * (3 - 2 * near), Math.sign(dx)]);
        }
      }
      for (const [letter, near, side] of values) {
        next.add(letter);
        letter.style.setProperty("--near", near.toFixed(3));
        letter.style.setProperty("--side", String(side));
      }
      for (const letter of active) if (!next.has(letter)) letter.style.removeProperty("--near");
      active = next;
    };
    const request = () => (frame ||= requestAnimationFrame(update));
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      request();
    };
    const onLeave = () => {
      x = y = -1e4;
      request();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
