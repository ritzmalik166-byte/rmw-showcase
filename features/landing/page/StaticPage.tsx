import { AboutSection } from "../sections/AboutSection";
import { ContactSection } from "../sections/ContactSection";
import { ShowreelSection } from "../sections/ShowreelSection";
import { HeroSection } from "../sections/HeroSection";
import { IntroSection } from "../sections/IntroSection";
import { NumbersSection } from "../sections/NumbersSection";
import { ServicesSection } from "../sections/ServicesSection";
import { WorkSection } from "../sections/WorkSection";

/** Plain version of the page, for visitors who ask for reduced motion. */
export function StaticPage() {
  return (
    <>
      <HeroSection />
      <ShowreelSection />
      <IntroSection />
      <WorkSection />
      <ServicesSection />
      <AboutSection />
      <NumbersSection />
      <ContactSection />
    </>
  );
}
