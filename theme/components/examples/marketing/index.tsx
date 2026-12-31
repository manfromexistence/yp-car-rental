import { Benefits } from "@theme/components/examples/marketing/benefits";
import { FAQ } from "@theme/components/examples/marketing/faq";
import { Footer } from "@theme/components/examples/marketing/footer";
import { Hero } from "@theme/components/examples/marketing/hero";
import { Insights } from "@theme/components/examples/marketing/insights";
import { LogoStrip } from "@theme/components/examples/marketing/logo-strip";
import { Metrics } from "@theme/components/examples/marketing/metrics";
import { Nav } from "@theme/components/examples/marketing/nav";
import { Newsletter } from "@theme/components/examples/marketing/newsletter";
import { Pricing } from "@theme/components/examples/marketing/pricing";
import { Testimonials } from "@theme/components/examples/marketing/testimonials";

export default function MarketingDemo() {
  return (
    <div className="flex flex-col">
      <div className="mx-auto w-full max-w-7xl px-5 py-2 lg:px-8">
        <p className="text-muted-foreground text-xs">
          Marketing blocks from{" "}
          <a
            href="https://shadcncraft.com?atp=tweakcn&src=marketing-preview"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground underline underline-offset-4"
          >
            shadcncraft Pro
          </a>
        </p>
      </div>

      <Nav />
      <Hero />
      <LogoStrip />
      <Benefits />
      <Testimonials />
      <Metrics />
      <Pricing />
      <Insights />
      <FAQ />
      <Newsletter />
      <Footer />
    </div>
  );
}
