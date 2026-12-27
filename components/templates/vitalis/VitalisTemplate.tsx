import "@/components/templates/vitalis/globals.css";

import { Navbar } from "@/components/templates/vitalis/sections/navbar";
import { Hero } from "@/components/templates/vitalis/sections/hero";
import { Brands } from "@/components/templates/vitalis/sections/brands";
import { Numbers } from "@/components/templates/vitalis/sections/numbers";
import { FeatureOne } from "@/components/templates/vitalis/sections/feature-one";
import { FeatureTabs } from "@/components/templates/vitalis/sections/feature-tabs";
import { Features } from "@/components/templates/vitalis/sections/features";
import { KeyBenefits } from "@/components/templates/vitalis/sections/key-benefits";
import { SmartTools } from "@/components/templates/vitalis/sections/smart-tools";
import { Integration } from "@/components/templates/vitalis/sections/integration";
import { Pricing } from "@/components/templates/vitalis/sections/pricing";
import { Testimonials } from "@/components/templates/vitalis/sections/testimonials";
import { Cta } from "@/components/templates/vitalis/sections/cta";
import { Footer } from "@/components/templates/vitalis/sections/footer";

/** Shared 12-section layout: branded for the YP homepage, untouched template on /heath and /health. */
export function VitalisTemplate({ branded = false }: { branded?: boolean }) {
  return (
    <div className="vitalis-scope bg-background text-foreground">
      <div className="section-wrapper">
        <a
          href="#main"
          className="bg-background text-foreground focus:ring-ring sr-only z-[60] rounded-md px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2"
        >
          Skip to content
        </a>
        <Navbar branded={branded} />
        <main id="main">
          <Hero branded={branded} />
          <Brands branded={branded} />
          <Numbers branded={branded} />
          <FeatureOne branded={branded} />
          <FeatureTabs branded={branded} />
          <Features branded={branded} />
          <KeyBenefits branded={branded} />
          <SmartTools branded={branded} />
          <Integration branded={branded} />
          <Pricing branded={branded} />
          <Testimonials branded={branded} />
          <Cta branded={branded} />
        </main>
        <Footer branded={branded} />
      </div>
    </div>
  );
}
