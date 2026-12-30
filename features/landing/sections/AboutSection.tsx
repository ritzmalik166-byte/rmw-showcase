import Link from "next/link";

export function AboutSection() {
  return (
    <section id="about" className="px-5 pt-8">
      <div className="grid gap-x-5 gap-y-10 md:grid-cols-2 md:items-end">
        <div className="uppercase">
          <h2 className="text-[clamp(2.75rem,4.725vw,90px)] leading-none tracking-[-0.03em]">Brands</h2>
          <p className="mt-2.5 text-[clamp(1.25rem,1.68vw,32px)] leading-none tracking-[-0.03em]">
            Think, feel, look, talk
          </p>
        </div>
        <div className="copy-lg grid gap-5 md:pl-[14px]">
          <p className="max-w-[600px]">
            We shape how brands think, feel, look, talk, and engage, ensuring every touchpoint
            delivers a seamless and memorable experience. Our strategic, creative, and digital
            expertise breathes life into brands, giving them a distinctive voice and identity.
          </p>
          <p>
            While some play it safe, we push boundaries. We believe in bold ideas, game-changing
            strategies, and fearless creativity. If you have the passion, curiosity, and drive,
            we’re here to make the impossible possible. 4:DESIGN is a branding agency for
            visionaries—those who believe branding can transform businesses, redefine industries,
            shift perceptions, and influence behaviors. Let’s build something extraordinary together.
          </p>
        </div>
      </div>
      <Link href="/#contact" className="label mt-10 ml-auto block w-fit hover:underline">
        Read more
      </Link>
    </section>
  );
}
