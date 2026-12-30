import { ProjectCard } from "../components/ProjectCard";
import { projects } from "../data/home";

// Column span and crop for each position in the six-project layout.
const layout = [
  { span: "md:col-span-12", frame: "aspect-[4/3] md:aspect-[21/9]" },
  { span: "md:col-span-5", frame: "aspect-[4/3] md:aspect-[4/5]" },
  { span: "md:col-span-7 md:self-end", frame: "aspect-[4/3]" },
  { span: "md:col-span-7", frame: "aspect-[4/3]" },
  { span: "md:col-span-5 md:self-end", frame: "aspect-[4/3] md:aspect-[4/5]" },
  { span: "md:col-span-12", frame: "aspect-[4/3] md:aspect-[21/9]" },
];

export function WorkSection() {
  return (
    <section id="work" className="gutter section-space">
      <h2 className="heading-xl">Selected projects</h2>
      <div className="mt-12 grid gap-x-8 gap-y-14 md:mt-20 md:grid-cols-12 md:gap-y-24">
        {projects.map((project, index) => {
          const { span, frame } = layout[index % layout.length];
          return (
            <ProjectCard
              key={project.title}
              project={project}
              className={span}
              frameClassName={frame}
            />
          );
        })}
      </div>
    </section>
  );
}
