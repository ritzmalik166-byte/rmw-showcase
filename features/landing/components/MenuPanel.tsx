"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { contactGroups, navigation, socials } from "../data/landing";
import { RollLetter } from "../motion/HoverText";
import { closeMenuModel, openMenuModel, showMenuForm } from "../stage/menuModel";

const SHADES = ["#0c143c", "#0e1847", "#101c52", "#0e1847", "#0b1236", "#0c143c"];
const EASE = [0.76, 0, 0.24, 1] as const;

/** Six blades swing in from the edges and seal the screen, like a camera shutter closing. */
function Shutter({ still }: { still: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      className="absolute top-1/2 left-1/2"
      initial={{ rotate: still ? 0 : -75 }}
      animate={{ rotate: 0 }}
      exit={{ rotate: still ? 0 : 55, transition: { duration: 0.8, delay: still ? 0 : 0.2, ease: EASE } }}
      transition={{ duration: 0.95, ease: EASE }}
    >
      {SHADES.map((shade, i) => (
        <div key={i} className="absolute" style={{ transform: `rotate(${i * 60}deg)` }}>
          <motion.div
            className="absolute top-0 left-[-150vmax] h-[150vmax] w-[300vmax] border-t border-ice/25"
            style={{ backgroundColor: shade }}
            initial={{ y: "75vmax" }}
            animate={{ y: "0vmax" }}
            exit={{ y: "75vmax", transition: { duration: still ? 0 : 0.8, delay: still ? 0 : 0.2, ease: EASE } }}
            transition={{ duration: still ? 0 : 0.95, ease: EASE }}
          />
        </div>
      ))}
    </motion.div>
  );
}

/** Odd letters roll up and even letters roll down, meshing like gear teeth. */
function MeshedText({ text, delay, still }: { text: string; delay: number; still: boolean }) {
  return [...text].map((letter, i) => {
    const up = i % 2 === 0;
    return (
      <span key={i} aria-hidden="true" className="inline-block overflow-hidden whitespace-pre">
        <motion.span
          className="block"
          initial={still ? false : { y: up ? "105%" : "-105%" }}
          animate={{ y: 0 }}
          // Two lines, because the hover copy waits one line beyond each letter.
          exit={{ y: up ? "-210%" : "210%", transition: { duration: 0.28, ease: EASE } }}
          transition={{ delay: delay + i * 0.018, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <RollLetter letter={letter} up={up} color="text-sky" />
        </motion.span>
      </span>
    );
  });
}

export function MenuPanel({ onClose }: { onClose: () => void }) {
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    openMenuModel();
    return closeMenuModel;
  }, []);

  return (
    <motion.nav
      id="site-menu"
      aria-label="Main"
      data-lenis-prevent
      className="fixed inset-0 z-40 overflow-hidden text-paper"
      exit={{ pointerEvents: "none", transition: { when: "afterChildren" } }}
    >
      <Shutter still={still} />
      {/* Everything readable is gone before the blades open. */}
      <motion.div
        exit={{ opacity: 0, transition: { duration: 0.12, delay: still ? 0 : 0.16 } }}
        className="relative flex h-full flex-col justify-between gap-8 overflow-x-hidden overflow-y-auto px-5 pt-[84px] pb-6"
      >
        <ul className="group/list">
          {navigation.map((item, i) => (
            <li key={item.href} className="transition-opacity duration-300 group-hover/list:opacity-35 hover:opacity-100!">
              <a
                href={item.href}
                aria-label={item.label}
                onClick={onClose}
                onPointerEnter={() => showMenuForm(item.form)}
                onFocus={() => showMenuForm(item.form)}
                className="group flex w-fit items-start text-[clamp(1.75rem,min(6vw,6.6svh),6rem)] leading-[1.06] tracking-[-0.045em] uppercase"
              >
                <MeshedText text={item.label} delay={0.45 + i * 0.045} still={still} />
                <motion.span
                  aria-hidden="true"
                  className="label mt-[0.6em] ml-2 text-ice/70 tabular-nums"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  exit={{ scaleY: 0, transition: { duration: 0.2 } }}
                  transition={{ delay: 0.7 + i * 0.045, duration: 0.3 }}
                >
                  {String(i + 1).padStart(2, "0")}
                </motion.span>
              </a>
            </li>
          ))}
        </ul>

        <motion.div
          className="grid gap-x-8 gap-y-5 border-t border-ice/30 pt-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr_1fr]"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          exit={{ clipPath: "inset(0 0 0 100%)", transition: { duration: 0.25 } }}
          transition={{ delay: still ? 0 : 0.8, duration: still ? 0 : 0.8, ease: EASE }}
        >
          {contactGroups.map((group) => (
            <div key={group.title}>
              <p className="label text-ice">{group.title}</p>
              {group.links.map((link) => (
                <a key={link.href} href={link.href} className="mt-2 block max-w-[34em] text-base leading-[1.35] hover:text-sky">{link.label}</a>
              ))}
            </div>
          ))}
          <div>
            <p className="label text-ice">Follow</p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base max-md:pr-16">
              {socials.map((item) => (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="hover:text-sky">{item.label}</a>
              ))}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.nav>
  );
}
