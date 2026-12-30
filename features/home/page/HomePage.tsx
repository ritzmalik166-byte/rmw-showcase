import { ApproachSection } from "../sections/ApproachSection";
import { ClientsSection } from "../sections/ClientsSection";
import { ContactSection } from "../sections/ContactSection";
import { HeroSection } from "../sections/HeroSection";
import { ServicesSection } from "../sections/ServicesSection";
import { TestimonialSection } from "../sections/TestimonialSection";
import { WorkSection } from "../sections/WorkSection";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <WorkSection />
      <ClientsSection />
      <ApproachSection />
      <ServicesSection />
      <TestimonialSection />
      <ContactSection />
    </>
  );
}
