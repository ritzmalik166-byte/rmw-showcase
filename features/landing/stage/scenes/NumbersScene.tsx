"use client";

import { useRef } from "react";
import { numbers } from "../../data/landing";
import { HoverText } from "../../motion/HoverText";
import { between, smooth, useScene } from "../../motion/useScene";

/** Counters built from rolling digit wheels, like an old odometer. */
export function NumbersScene() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (section) => {
    const wheels = [...section.querySelectorAll<HTMLElement>("[data-wheel]")];
    const rules = [...section.querySelectorAll<HTMLElement>("[data-rule]")];
    return (progress) => {
      wheels.forEach((wheel) => {
        const row = Number(wheel.dataset.row);
        const roll = smooth(between(progress, 0.05 + row * 0.14, 0.45 + row * 0.14));
        wheel.style.transform = `translateY(${(-roll * Number(wheel.dataset.wheel) * 5).toFixed(3)}%)`;
      });
      rules.forEach((rule, i) => {
        rule.style.transform = `scaleX(${smooth(between(progress, i * 0.14, 0.35 + i * 0.14)).toFixed(3)})`;
      });
    };
  });

  return (
    <section ref={root} id="numbers" data-scene="numbers" className="relative h-[260svh]">
      <div className="backdrop bg-mist" />
      <div className="stage grid content-center px-5 md:pl-[34vw]">
        <h2 className="label absolute top-[88px] left-5">Numbers and recognition</h2>
        {numbers.map((item, row) => (
          <div key={item.label} className="group relative grid items-center gap-x-5 gap-y-3 py-6 transition-[color,padding] duration-500 hover:text-paper md:grid-cols-2 md:hover:px-5">
            {/* Royal blue floods the row from below while it is pointed at. */}
            <span aria-hidden="true" className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-royal transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100" />
            <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-ink" />
            <h3 className="text-[clamp(3.6rem,9vw,11rem)] leading-none tracking-[-0.04em] tabular-nums">
              <span className="sr-only">{item.value}</span>
              <span aria-hidden="true" data-hover className="flex [--hover-color:var(--color-ice)]">
                {[...item.value].map((character, i) =>
                  /\d/.test(character) ? (
                    <span key={i} className="hover-char h-[1em] overflow-hidden">
                      {/* Two turns of ten digits; the wheel stops on the second. */}
                      <span data-wheel={10 + Number(character)} data-row={row} className="block">
                        {Array.from({ length: 20 }, (_, digit) => <span key={digit} className="block h-[1em]">{digit % 10}</span>)}
                      </span>
                    </span>
                  ) : (
                    <span key={i} className="hover-char">{character}</span>
                  ),
                )}
              </span>
            </h3>
            <div data-hover className="copy max-w-[402px] [--hover-color:var(--color-ice)]">
              <p><HoverText text={item.label} /></p>
              {item.detail && <p className="mt-2.5"><HoverText text={item.detail} by="word" /></p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
