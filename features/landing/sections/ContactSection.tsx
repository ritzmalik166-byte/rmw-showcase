import Image from "next/image";
import { brand, contact, contactLinks } from "../data/landing";

export function ContactSection() {
  return (
    <footer
      id="contact"
      className="relative isolate flex min-h-[943px] flex-col justify-between overflow-hidden px-5 pt-5 text-white"
    >
      <Image
        src="/images/forest-contact.webp"
        alt=""
        fill
        sizes="100vw"
        quality={90}
        className="-z-10 object-cover"
      />
      <div>
        <h2 className="label font-medium tracking-normal">Get in touch</h2>
        <ul className="mt-[9px]">
          {contactLinks.map((link) => (
            <li key={link.note}>
              <a href={link.href} className="group flex w-fit items-start pb-2.5 uppercase">
                <span className={`title-lg text-[clamp(1.6rem,4.2vw,80px)] group-hover:opacity-70 ${link.tight ? "tracking-[-0.05em]" : ""}`}>{link.label}</span>
                <span className="label mt-[7px] ml-[9px] font-medium tracking-normal">{link.note}</span>
              </a>
            </li>
          ))}
        </ul>
        <address className="mt-[7px] label font-medium tracking-normal not-italic">{contact.address}</address>
      </div>
      <div className="label relative mt-16 flex min-h-[51px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white font-medium max-md:py-4">
        <p>
          <span className="inline-block w-[26px]">©</span>
          {brand.year} 4Design. All rights reserved. Find us.
        </p>
        <p className="md:absolute md:left-[47.8%]">
          <a href={contact.instagramHref} aria-label="Instagram">IN</a>,{" "}
          <a href={contact.phoneHref} aria-label="Phone">PH</a>,{" "}
          <a href={contact.mailHref} aria-label="Email">EM</a>
        </p>
        <p className="md:absolute md:left-[86.2%]">Privacy policy</p>
        <p>©{brand.year}</p>
      </div>
    </footer>
  );
}
