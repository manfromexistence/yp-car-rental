import React from "react";
import { Header } from "@mono/components/header";
import { HeroSection } from "@mono/components/sections/hero-section";
import { PhilosophySection } from "@mono/components/sections/philosophy-section";
import { FeaturedProductsSection } from "@mono/components/sections/featured-products-section";
import { TechnologySection } from "@mono/components/sections/technology-section";
import { GallerySection } from "@mono/components/sections/gallery-section";
import { CollectionSection } from "@mono/components/sections/collection-section";
import { EditorialSection } from "@mono/components/sections/editorial-section";
import { TestimonialsSection } from "@mono/components/sections/testimonials-section";
import { FooterSection } from "@mono/components/sections/footer-section";

/** YP Auto Rental rebrand of the MONO layout, with the Vitalis app-store footer. */
export function YpMonoHome() {
  return (
    <main className="mono-home min-h-screen bg-background">
      <Header />
      <HeroSection />
      <PhilosophySection />
      <FeaturedProductsSection />
      <TechnologySection />
      <GallerySection />
      <CollectionSection />
      <EditorialSection />
      <TestimonialsSection />
      <FooterSection />
    </main>
  );
}
