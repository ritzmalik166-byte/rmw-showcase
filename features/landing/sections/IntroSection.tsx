import Link from "next/link";

export function IntroSection() {
  return (
    <section className="px-5 pt-[58.6px] pb-[91.4px]">
      <p className="copy-lg max-w-[600px] md:ml-[calc(50%+25px)]">
        4:DESIGN is a branding agency in New Delhi, working with clients across Delhi NCR, India and
        abroad. For 20+ years we have built brands for hotels, restaurants, real estate developers
        and consumer companies. We take a brand from strategy and naming to logo and identity
        design, packaging design, spaces, film and digital.
      </p>
      <Link href="/#about" className="label mt-5 ml-auto block w-fit hover:underline">
        Read more
      </Link>
    </section>
  );
}
