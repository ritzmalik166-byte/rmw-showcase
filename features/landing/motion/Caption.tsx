"use client";

import { AnimatePresence, motion } from "framer-motion";

/** One line of text that flips like a departure board when it changes. */
export function Caption({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`block overflow-hidden [perspective:400px] ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          className="block origin-bottom"
          initial={{ rotateX: -92 }}
          animate={{ rotateX: 0 }}
          exit={{ rotateX: 92 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
