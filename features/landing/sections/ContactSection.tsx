import { ProjectVideo } from "../components/ProjectVideo";
import { brand, contact, contactLinks, officeFilm, socials } from "../data/landing";

export function ContactSection() {
  return (
    <footer
      id="contact"
      className="relative isolate flex min-h-[943px] flex-col justify-between overflow-hidden px-5 pt-5 text-white"
    >
      <div className="absolute inset-0 -z-10">
        <ProjectVideo video={officeFilm} />
        <div className="pointer-events-none absolute inset-0 bg-navy/60" />
      </div>
      <div>
        <h2 className="label font-medium tracking-normal">Get in touch</h2>
        <ul className="mt-[9px]">
          {contactLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="group flex w-fit items-start pb-2.5 uppercase max-md:flex-col-reverse">
                <span className="title-lg text-[clamp(1.6rem,4.2vw,80px)] group-hover:opacity-70">{link.label}</span>
                <span className="label mt-[7px] font-medium whitespace-nowrap md:ml-[9px] tracking-normal">{link.note}</span>
              </a>
            </li>
          ))}
        </ul>
        <address className="mt-[7px] label font-medium tracking-normal not-italic">{contact.address}</address>
      </div>
      <div className="label relative mt-16 flex min-h-[51px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white font-medium max-md:py-4 max-md:pr-20">
        <p>
          <span className="inline-block w-[26px]">©</span>
          {brand.year} Ritz Media World. All rights reserved.
        </p>
        <p className="md:absolute md:left-[47.8%]">
          {socials.map((item, i) => (
              <span key={item.label}>{i > 0 && ", "}<a href={item.href} target="_blank" rel="noreferrer" className="hover:text-ice">{item.label}</a></span>
            ))}
        </p>
        <p className="md:absolute md:left-[86.2%]">Privacy policy</p>
        <p>©{brand.year}</p>
      </div>
    </footer>
  );
}
