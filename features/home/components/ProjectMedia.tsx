import type { Project } from "../data/home";
import { ProjectArt } from "./ProjectArt";

export function ProjectMedia({ project }: { project: Project }) {
  const { media, art } = project;

  if (!media) return <ProjectArt variant={art} />;

  if (media.type === "video") {
    return (
      <video
        src={media.url}
        aria-label={media.alt}
        className="size-full object-cover"
        autoPlay
        muted
        loop
        playsInline
      />
    );
  }

  return (
    // Plain img lets you paste a link from any host without extra config.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} alt={media.alt} loading="lazy" className="size-full object-cover" />
  );
}
