import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { HeroSection } from '../../components/landing/HeroSection';
import { StatsSection } from '../../components/landing/StatsSection';
import { HowItWorksSection } from '../../components/landing/HowItWorksSection';
import { FeatureShowcase } from '../../components/landing/FeatureShowcase';
import { FinalCtaSection } from '../../components/landing/FinalCtaSection';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4F2EB] flex flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <HeroSection />
        <StatsSection />
        <HowItWorksSection />
        <FeatureShowcase />
        <FinalCtaSection />
      </main>
      <PublicFooter />
    </div>
  );
}
