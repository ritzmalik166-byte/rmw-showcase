"use client";

import Image from "next/image";
import { useRef } from "react";
import { brand, contact, contactLinks } from "../../data/landing";
import { aperture } from "../../motion/masks";
import { between, smooth, useScene } from "../../motion/useScene";

/** The forest opens through the aperture, and the contact lines turn over like cubes. */
export function ContactScene() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (section) => {
    const forest = section.querySelector<HTMLElement>("[data-forest]")!;
    const lines = [...section.querySelectorAll<HTMLElement>("[data-line]")];
    const width = window.innerWidth;
    const height = window.innerHeight;
    const full = Math.hypot(width, height);
    return (progress) => {
      const open = smooth(between(progress, 0, 0.6));
      forest.style.clipPath = open === 1 ? "none" : aperture(width * 0.74, height * 0.55, 40 + open * full, open * 2);
      lines.forEach((line, i) => {
        const turn = smooth(between(progress, 0.35 + i * 0.06, 0.6 + i * 0.06));
        line.style.transform = `rotateX(${(-100 * (1 - turn)).toFixed(2)}deg)`;
        line.style.visibility = turn > 0 ? "visible" : "hidden";
      });
    };
  });

  return (
    <footer ref={root} id="contact" data-scene="contact" className="relative h-[260svh] text-white">
      {/* Sticky at the backdrop level, so the 3D model stays in front of the photo. */}
      <div className="backdrop bg-mist">
        <div data-forest className="sticky top-0 h-svh">
          <div className="relative size-full bg-plum">
          <Image src="/images/forest-contact.webp" alt="" fill sizes="100vw" quality={90} className="object-cover" />
          <div className="absolute inset-0 bg-ink/30" />
          </div>
        </div>
      </div>
      <div className="stage flex flex-col justify-between px-5 pt-[88px]">
        <div className="[perspective:900px]">
          <h2 data-line className="label font-medium tracking-normal">Get in touch</h2>
          <ul className="mt-4">
            {contactLinks.map((link) => (
              <li key={link.note} data-line className="origin-[50%_50%_-0.5em]">
                <a href={link.href} className="group flex w-fit items-start pb-2.5 uppercase">
                  <span className="text-[clamp(1.6rem,5.4vw,100px)] leading-none tracking-[-0.04em] transition-[letter-spacing] duration-500 group-hover:tracking-[0.01em]">{link.label}</span>
                  <span className="label mt-[7px] ml-[9px] font-medium tracking-normal">{link.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <address data-line className="label mt-[7px] leading-[1.4] font-medium tracking-normal not-italic">{contact.address}</address>
        </div>
        <div data-line className="label flex min-h-[51px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white font-medium max-md:py-4 md:pr-24">
          <p>© {brand.year} 4Design. All rights reserved.</p>
          <p>
            <a href={contact.instagramHref} aria-label="Instagram">IN</a>,{" "}
            <a href={contact.phoneHref} aria-label="Phone">PH</a>,{" "}
            <a href={contact.mailHref} aria-label="Email">EM</a>
          </p>
          <p>Privacy policy</p>
        </div>
      </div>
    </footer>
  );
}
