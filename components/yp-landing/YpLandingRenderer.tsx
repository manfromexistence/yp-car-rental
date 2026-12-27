"use client";

import React from "react";
import "./globals.css";

import { CmsEditProvider, CmsEditable } from "@/components/cms/CmsEditable";
import type { CmsData } from "@/store/cms-store";

import { Navbar } from "./sections/navbar";
import { Hero } from "./sections/hero";
import { FleetShowcase } from "./sections/fleet-showcase";
import { Integration } from "./sections/integration";
import { RentalExtras } from "./sections/rental-extras";
import { Faq } from "./sections/faq";
import { Footer } from "./sections/footer";

export function YpLandingRenderer({
  data,
  editMode = false,
  preview = false,
  activeSectionId = "",
  onSelectSection,
}: {
  data: CmsData;
  editMode?: boolean;
  preview?: boolean;
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
}) {
  const [pickup, setPickup] = React.useState<{ label: string; airport: boolean }>();
  const accent = data.brand.accentColor || "#1D5BFF";
  const accentStyle = {
    "--yp-accent": accent,
    "--brand": accent,
    "--accent": accent,
    "--ring": accent,
    "--theme-color-01": accent,
  } as React.CSSProperties;

  return (
    <CmsEditProvider
      editMode={editMode}
      preview={preview}
      activeSectionId={activeSectionId}
      onSelectSection={onSelectSection}
    >
      <div
        className="yp-landing-scope bg-background text-foreground"
        style={accentStyle}
        data-cms-renderer="true"
      >
        <div className="section-wrapper">
          <a
            href="#main"
            className="bg-background text-foreground focus:ring-ring sr-only z-[60] rounded-md px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2"
          >
            Skip to content
          </a>
          <CmsEditable sectionId="navbar" label="Navbar">
            <Navbar data={data.navbar} brand={data.brand} />
          </CmsEditable>
          <main id="main">
            <CmsEditable sectionId="hero" label="Hero">
              <Hero data={data.hero} quickSearch={data.quickSearch} pickup={pickup} />
            </CmsEditable>

            <CmsEditable sectionId="fleet" label="Fleet">
              <FleetShowcase data={data.fleet} />
            </CmsEditable>

            <RentalExtras />
            <CmsEditable sectionId="locations" label="Pickup locations">
              <Integration data={data.locations} onPick={setPickup} />
            </CmsEditable>

            <CmsEditable sectionId="faq" label="FAQ">
              <Faq data={data.faq} />
            </CmsEditable>
          </main>
          <CmsEditable sectionId="footer" label="Footer">
            <Footer data={data.footer} brand={data.brand} />
          </CmsEditable>
        </div>
      </div>
    </CmsEditProvider>
  );
}
