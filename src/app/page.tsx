import { getCurrentUser } from "@/lib/auth/dal";
import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import { WhatShouldIKnowSection } from "@/components/marketing/what-should-i-know";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { Pricing } from "@/components/marketing/pricing";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingFooter } from "@/components/marketing/footer";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <>
      <MarketingNav isAuthed={Boolean(user)} />
      <main>
        <Hero />
        <WhatShouldIKnowSection />
        <FeatureGrid />
        <Pricing />
        <CtaBand />
      </main>
      <MarketingFooter />
    </>
  );
}
