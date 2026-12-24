import { FeaturesBento } from "./features-bento";
import { HeroSection } from "./hero-section";
import { IntegrationsSection } from "./integrations-section";
import { LandingFooter } from "./landing-footer";
import { LandingNav } from "./landing-nav";
import { ScreenshotsShowcase } from "./screenshots-showcase";

export function LandingPage() {
  return (
    <div className="dark min-h-svh w-full overflow-x-clip bg-app text-ink">
      <LandingNav />
      <main>
        <HeroSection />
        <ScreenshotsShowcase />
        <FeaturesBento />
        <IntegrationsSection />
      </main>
      <LandingFooter />
    </div>
  );
}
