"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "@/components/ui/Wordmark";
import { navigation } from "./navigation";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 bg-haze text-navy"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <div className="gutter flex h-16 items-center justify-between">
        <Link href="/" aria-label="RMW Showcase home" onClick={() => setOpen(false)}>
          <Wordmark className="h-6 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden gap-9 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-2 font-medium transition-colors hover:text-muted"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="min-h-11 px-2 font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="gutter absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] overflow-y-auto bg-haze pt-8 md:hidden"
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className="block py-3 font-display text-4xl font-semibold tracking-tight"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
