import Image from "next/image";
import { ProjectVideo } from "../components/ProjectVideo";
import { brand, headlineReel } from "../data/landing";

export function HeroSection() {
  return (
    <section className="relative flex min-h-[663px] flex-col justify-between px-5 pt-[180px] pb-5 md:pt-[228px]">
      <Image
        src="/images/award-badge.webp"
        alt="International Property Awards accredited agency"
        width={292}
        height={77}
        unoptimized
        preload
        className="absolute top-[121px] right-0 max-md:top-20 max-md:w-52"
      />
      <h1 className="text-[clamp(2.25rem,3.675vw,70px)] leading-[1.014] tracking-[-0.03em] uppercase">
        <span className="relative -top-0.5 mb-[13px] flex items-center max-sm:flex-wrap">
          Branding
          <span className="relative mr-[15px] ml-3 inline-block aspect-video w-[1.714em] overflow-hidden">
            <ProjectVideo video={headlineReel} />
          </span>
          agency
        </span>
        <span className="block">From New Delhi,</span>
        <span className="block">working globally.</span>
      </h1>
      <div className="label relative flex justify-between gap-6">
        <p>Ideas can come from anywhere.</p>
        <p className="absolute left-[57.6%] hidden md:block">
          Scroll to view more <span aria-hidden="true" className="-ml-[3px]">↓</span>
        </p>
        <p>©{brand.year}</p>
      </div>
    </section>
  );
}
