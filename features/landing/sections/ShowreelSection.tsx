import { ProjectVideo } from "../components/ProjectVideo";
import { showreel } from "../data/landing";

export function ShowreelSection() {
  return (
    <section className="relative aspect-video overflow-hidden bg-ink">
      <ProjectVideo video={showreel} />
    </section>
  );
}
