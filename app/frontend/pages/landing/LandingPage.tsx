import { HeroSection } from "./HeroSection";
import { ServicesSection } from "./ServicesSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { WhyChooseUsSection } from "./WhyChooseUsSection";
import { PricingSection } from "./PricingSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { FaqSection } from "./FaqSection";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <WhyChooseUsSection />
      <PricingSection />
      <TestimonialsSection />
      <FaqSection />
    </>
  );
}
