import { testimonial } from "../data/home";

export function TestimonialSection() {
  return (
    <section className="gutter section-space bg-lilac">
      <figure className="md:ml-[25%]">
        <blockquote className="heading-xl max-w-[24ch]">“{testimonial.quote}”</blockquote>
        <figcaption className="mt-10 text-lg">
          <span className="font-semibold">{testimonial.name}</span>
          <br />
          {testimonial.role}
        </figcaption>
      </figure>
    </section>
  );
}
