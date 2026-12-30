import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { navigation } from "./navigation";

export function Footer() {
  return (
    <footer className="gutter bg-plum pt-16 pb-8 text-haze">
      <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
        <Wordmark className="w-full max-w-md" accentClassName="fill-lilac" />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-2 transition-colors hover:text-lilac"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mt-14 text-sm text-haze/70">© RMW. All rights reserved.</p>
    </footer>
  );
}
