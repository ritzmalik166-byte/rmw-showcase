import Link from "next/link";
import { ProjectCard } from "../components/ProjectCard";
import { projectRows } from "../data/landing";

export function WorkSection() {
  return (
    <section id="work" className="px-5">
      <h2 className="title-lg border-t border-ink pt-5 uppercase [word-spacing:0.045em]">Selected work</h2>
      <div className="mt-[69px] grid gap-[19px]">
        {projectRows.map((row) => {
          const total = row.reduce((sum, { width, height }) => sum + width / height, 0);
          return (
            <div key={row[0].src} className="grid grid-flow-row-dense grid-cols-2 items-start gap-x-5 gap-y-[19px] lg:flex">
              {row.map((project) => (
                <ProjectCard
                  key={project.src}
                  project={project}
                  share={project.width / project.height / total}
                />
              ))}
            </div>
          );
        })}
      </div>
      <Link href="/#work" className="label mt-[50px] ml-auto block w-fit hover:underline">
        View all
      </Link>
    </section>
  );
}
