import { services } from "../data/home";

export function ServicesSection() {
  return (
    <section id="services" className="gutter section-space bg-navy text-haze">
      <h2 className="heading-xl">What we make</h2>
      <dl className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
        {services.map((service) => (
          <div key={service.title}>
            <dt className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              {service.title}
            </dt>
            <dd className="mt-3 max-w-[36ch] text-lg leading-relaxed text-haze/75">
              {service.detail}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
