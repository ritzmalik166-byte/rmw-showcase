import type { Project } from "../data/home";
import { ProjectMedia } from "./ProjectMedia";

type ProjectCardProps = { project: Project; className?: string; frameClassName: string };

export function ProjectCard({ project, className, frameClassName }: ProjectCardProps) {
  return (
    <article className={className}>
      <div className={`overflow-hidden ${frameClassName}`}>
        <ProjectMedia project={project} />
      </div>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">
          {project.title}
        </h3>
        <p className="text-muted">{project.discipline}</p>
      </div>
      <p className="mt-1 text-muted">{project.summary}</p>
    </article>
  );
}
