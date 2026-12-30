import { contact } from "../data/home";

export function ContactSection() {
  return (
    <section id="contact" className="gutter section-space bg-royal">
      <h2 className="heading-xl max-w-[12ch]">Have something worth showing?</h2>
      <a
        href={`mailto:${contact.email}`}
        className="mt-10 inline-block bg-navy px-7 py-4 text-lg font-semibold text-haze transition-colors hover:bg-haze hover:text-navy focus-visible:outline-navy md:mt-14"
      >
        Email us about a project
      </a>
    </section>
  );
}
