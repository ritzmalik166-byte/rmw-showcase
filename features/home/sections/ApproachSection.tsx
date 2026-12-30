import { steps } from "../data/home";

export function ApproachSection() {
  return (
    <section id="approach" className="gutter section-space grid gap-12 md:grid-cols-12">
      <h2 className="heading-xl max-w-[12ch] md:sticky md:top-28 md:col-span-6 md:self-start">
        Four moves from brief to launch
      </h2>
      <ol className="grid gap-12 md:col-span-5 md:col-start-8 md:gap-16">
        {steps.map((step, index) => (
          <li key={step.title}>
            <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              {index + 1}. {step.title}
            </h3>
            <p className="mt-3 max-w-[40ch] text-lg leading-relaxed text-muted">{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
