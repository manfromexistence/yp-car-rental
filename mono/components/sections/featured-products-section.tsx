"use client";

import { FadeImage } from "@mono/components/fade-image";

const features = [
  { image: "/images/splash-hero.jpg", span: "col-span-2 row-span-2" }, // Large
  { image: "/images/bmw-x5.jpg", span: "col-span-1 row-span-1" }, // Small
  { image: "/images/mercedes-eclass.jpg", span: "col-span-1 row-span-1" }, // Small
  { image: "/images/jeep-grand-cherokee.jpg", span: "col-span-1 row-span-2" }, // Tall
  { image: "/images/toyota-camry.jpg", span: "col-span-1 row-span-1" }, // Small
  { image: "/images/ford-f150.jpg", span: "col-span-2 row-span-1" }, // Wide
  { image: "/images/hyundai-kona.jpg", span: "col-span-1 row-span-1" }, // Small
  { image: "/images/nissan-altima.jpg", span: "col-span-1 row-span-2" }, // Tall
  { image: "/images/bmw-x5.jpg", span: "col-span-2 row-span-1" }, // Wide
  { image: "/images/mercedes-eclass.jpg", span: "col-span-1 row-span-1" }, // Small
];

export function FeaturedProductsSection() {
  return (
    <section id="fleet" className="relative bg-background py-20 md:py-32">
      <div className="px-4 md:px-12 lg:px-20">
        {/* Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full max-w-7xl mx-auto auto-rows-[180px] md:auto-rows-[220px]">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`relative overflow-hidden rounded-lg border border-gray-200 ${feature.span}`}
            >
              <FadeImage
                src={feature.image || "/mono/placeholder.svg"}
                alt={`YP Auto Rental Miami fleet photo ${index + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
