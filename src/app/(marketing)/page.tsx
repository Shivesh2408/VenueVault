import { HeroSection } from "@/features/landing/components/hero-section";
import { CategoryShowcase } from "@/features/landing/components/category-showcase";
import { FeaturedVenues } from "@/features/landing/components/featured-venues";
import { WhyVenueVault } from "@/features/landing/components/why-venuevault";
import { BecomeHostCTA } from "@/features/landing/components/become-host-cta";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <HeroSection />
      <CategoryShowcase />
      <FeaturedVenues />
      <WhyVenueVault />
      <BecomeHostCTA />
    </div>
  );
}
