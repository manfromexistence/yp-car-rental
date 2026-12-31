"use client";

import { Footer } from "@theme/components/footer";
import { AIGenerationCTA } from "@theme/components/home/ai-generation-cta";
import { CTA } from "@theme/components/home/cta";
import { FAQ } from "@theme/components/home/faq";
import { Features } from "@theme/components/home/features";
import { Header } from "@theme/components/home/header";
import { Hero } from "@theme/components/home/hero";
import { HowItWorks } from "@theme/components/home/how-it-works";
import { Testimonials } from "@theme/components/home/testimonials";
// import { ThemePresetSelector } from "@theme/components/home/theme-preset-selector";
import { useEffect, useState } from "react";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="bg-background text-foreground flex min-h-[100dvh] flex-col items-center justify-items-center">
      <Header
        isScrolled={isScrolled}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
      <main className="w-full flex-1">
        <Hero />
        {/* <ThemePresetSelector /> */}
        <Testimonials />
        <Features />
        <AIGenerationCTA />
        <HowItWorks />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
