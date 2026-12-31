"use client";

import { useRef } from "react";
import { ProjectVideo } from "../../components/ProjectVideo";
import { brand, contact, contactLinks, officeFilm, socials } from "../../data/landing";
import { aperture } from "../../motion/masks";
import { HoverText, RollLetter } from "../../motion/HoverText";
import { between, smooth, useScene } from "../../motion/useScene";

/** The office film opens through the aperture, and the contact lines turn over like cubes. */
export function ContactScene() {
  const root = useRef<HTMLElement>(null);

  useScene(root, (section) => {
    const view = section.querySelector<HTMLElement>("[data-view]")!;
    const lines = [...section.querySelectorAll<HTMLElement>("[data-line]")];
    const width = window.innerWidth;
    const height = window.innerHeight;
    const full = Math.hypot(width, height);
    return (progress) => {
      const open = smooth(between(progress, 0, 0.6));
      view.style.clipPath = open === 1 ? "none" : aperture(width * 0.74, height * 0.55, 40 + open * full, open * 2);
      lines.forEach((line, i) => {
        const turn = smooth(between(progress, 0.3 + i * 0.05, 0.52 + i * 0.05));
        line.style.transform = `rotateX(${(-100 * (1 - turn)).toFixed(2)}deg)`;
        line.style.visibility = turn > 0 ? "visible" : "hidden";
      });
    };
  });

  return (
    <footer ref={root} id="contact" data-scene="contact" className="relative h-[260svh] text-white">
      {/* Sticky at the backdrop level, so the 3D model stays in front of the film. */}
      <div className="backdrop bg-mist">
        <div data-view className="sticky top-0 h-svh">
          <div className="relative size-full bg-navy">
            <ProjectVideo video={officeFilm} />
            <div className="absolute inset-0 bg-navy/45" />
            {/* Navy from the logo, so the finished wordmark stands clear of the film. */}
            <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-[#0c143c] from-35% to-transparent" />
          </div>
        </div>
      </div>
      <div className="stage flex flex-col px-5 pt-[88px] short:pt-[68px]">
        <div className="shrink-0 [perspective:900px]">
          <h2 data-line className="label font-medium tracking-normal">Get in touch</h2>
          <ul className="mt-4 short:mt-2.5 short:grid short:grid-cols-[auto_auto] short:justify-start short:gap-x-10">
            {contactLinks.map((link) => (
              <li key={link.href} data-line className="origin-[50%_50%_-0.5em]">
                <a href={link.href} className="group flex w-fit items-start pb-2.5 uppercase max-md:flex-col-reverse">
                  <span className="sr-only">{link.label}</span>
                  <span aria-hidden="true" className="footer-link leading-none tracking-[-0.04em] whitespace-pre">
                    {[...link.label].map((letter, i) => (
                      <span key={i} className="inline-block overflow-hidden align-top"><RollLetter letter={letter} up={i % 2 === 0} color="text-ice" /></span>
                    ))}
                  </span>
                  <span className="label mt-[7px] font-medium tracking-normal max-md:mb-1.5 whitespace-nowrap md:ml-[9px]">{link.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <address data-line data-hover className="[--hover-color:var(--color-ice)] label mt-[7px] leading-[1.4] font-medium tracking-normal not-italic"><HoverText text={contact.address} by="word" /></address>
        </div>
        {/* Left empty for the 3D logo, which ApertureModel sizes to fit. Ends above the WhatsApp button. */}
        <div data-logo-slot aria-hidden="true" className="my-2 min-h-0 flex-1 md:not-short:mb-10" />
        <div data-line className="label flex min-h-[51px] shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white font-medium py-4 max-md:pr-20 md:pr-24 short:gap-y-2 short:py-3">
          <p>© {brand.year} Ritz Media World. All rights reserved.</p>
          <p>
            {socials.map((item, i) => (
              <span key={item.label}>{i > 0 && ", "}<a href={item.href} target="_blank" rel="noreferrer" className="hover:text-ice">{item.label}</a></span>
            ))}
          </p>
          <p>Privacy policy</p>
        </div>
      </div>
    </footer>
  );
}
