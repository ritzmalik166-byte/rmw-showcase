import Image from "next/image";
import { workAnchors, type Project } from "../data/landing";
import { ProjectVideo } from "./ProjectVideo";

/** `share` is the part of the desktop row width this card fills, from 0 to 1. */
export function ProjectCard({ project, share }: { project: Project; share: number }) {
  const { caption, alt, width, height } = project;
  const ratio = width / height;
  const wide = ratio > 1.2;

  return (
    <figure id={workAnchors[project.src]} className={`min-w-0 ${wide ? "max-lg:col-span-2" : ""}`} style={{ flex: `${ratio} 1 0` }}>
      <figcaption className="caption mb-3 truncate leading-[1.4] text-[#333] lg:mb-5">{caption}</figcaption>
      <div className="relative overflow-hidden bg-ink/5" style={{ aspectRatio: `${width} / ${height}` }}>
        {project.type === "video" ? (
          <ProjectVideo video={project} />
        ) : (
          <Image
            src={project.src}
            alt={alt}
            fill
            quality={90}
            sizes={`(min-width: 1024px) ${Math.ceil(share * 100)}vw, ${wide ? 100 : 50}vw`}
            className="object-cover"
          />
        )}
      </div>
    </figure>
  );
}
