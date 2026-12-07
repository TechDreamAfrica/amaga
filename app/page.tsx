import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/sections/hero";
import { WhatWeAreBuilding } from "@/components/sections/what-we-build";
import { WhyItMatters } from "@/components/sections/why-it-matters";
import { ContributeSection } from "@/components/sections/contribute-section";
import { HowItWorks } from "@/components/sections/how-it-works";
import { WhoCanContribute } from "@/components/sections/who-can-contribute";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <WhatWeAreBuilding />
        <WhyItMatters />
        <ContributeSection />
        <HowItWorks />
        <WhoCanContribute />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
