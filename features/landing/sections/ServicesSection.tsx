import { DetailRow } from "../components/DetailRow";
import { industries, services } from "../data/landing";

export function ServicesSection() {
  return (
    <section
      id="services"
      className="grid gap-x-5 gap-y-10 px-5 pt-[161px] md:pl-[38px] lg:grid-cols-[603fr_1224fr]"
    >
      <h2 className="label">What we do</h2>
      <div className="[&>div:first-child]:pt-px [&>div:last-child]:border-b-0">
        {services.map((item) => (
          <DetailRow
            key={item.title}
            className="py-10"
            title={<span className="text-4xl leading-none font-medium tracking-[-0.01em]">{item.title}</span>}
          >
            {item.detail}
          </DetailRow>
        ))}
        {industries.map((item) => (
          <DetailRow
            key={item.title}
            className="py-10"
            title={<span className="text-[32px] leading-none font-medium tracking-[-0.01em]">{item.title}</span>}
          >
            {item.detail}
          </DetailRow>
        ))}
      </div>
    </section>
  );
}
