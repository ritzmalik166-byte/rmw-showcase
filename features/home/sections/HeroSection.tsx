import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";

export function HeroSection() {
  return (
    <section className="gutter pt-12 md:pt-20">
      <div className="grid gap-8 md:grid-cols-12 md:items-end">
        <h1 className="max-w-[17ch] font-display text-[clamp(2.6rem,6vw,6rem)] leading-none font-semibold tracking-[-0.035em] text-balance md:col-span-8">
          Good work deserves a proper look.
        </h1>
        <div className="md:col-span-4">
          <p className="max-w-[38ch] text-lg leading-relaxed text-muted">
            RMW Showcase brings our brands, campaigns, films and websites together in one place.
          </p>
          <Link
            href="/#work"
            className="mt-6 inline-block bg-plum px-6 py-3.5 font-medium text-haze transition-colors hover:bg-tangerine hover:text-plum"
          >
            See the projects
          </Link>
        </div>
      </div>
      {/* Showreel slot: replace the wordmark with a video when it is ready. */}
      <div className="mt-12 grid aspect-[4/3] place-items-center bg-tangerine px-[8%] text-plum md:mt-20 md:aspect-[21/9]">
        <Wordmark className="w-full max-w-5xl" accentClassName="fill-haze" />
      </div>
    </section>
  );
}
