"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Shows the animated page, or a still one when the visitor's system asks for less motion. */
export function MotionSwitch({ children, still }: { children: ReactNode; still: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return reduced ? still : children;
}
