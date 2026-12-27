"use client";

import React from "react";
import Link from "next/link";
import { getTemplateCopy } from "@/components/templates/vitalis/copy";

function FooterLink({ href, label }: { href: string; label: string }) {
  if (href.startsWith("#") || href.startsWith("http")) {
    return (
      <a href={href} className="text-sm font-medium text-[#0B1F4B] transition-colors hover:text-[#1D5BFF]">
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className="text-sm font-medium text-[#0B1F4B] transition-colors hover:text-[#1D5BFF]">
      {label}
    </Link>
  );
}

/** YP Auto Rental footer grafted from the Vitalis template (with App Store & Google Play badges). */
export function FooterSection() {
  const copy = getTemplateCopy(true);
  const columns = copy.footerColumns.map((column) => ({
    ...column,
    links: column.links.map((link) =>
      link.label === "My bookings" ? { ...link, label: "My Bookings" } : link,
    ),
  }));

  return (
    <footer className="bg-background">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-20 lg:px-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between lg:gap-20">
          {/* Brand */}
          <div className="max-w-sm space-y-5">
            <Link href="/" aria-label={copy.homeLabel} className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#0B1F4B] to-[#1D5BFF] text-sm font-extrabold italic tracking-tighter text-white"
              >
                YP
              </span>
              <span className="text-lg font-semibold tracking-tight text-[#0B1F4B]">{copy.brandName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#56637A]">{copy.footerDescription}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={copy.storeHrefs.appStore}
                target="_blank"
                rel="noreferrer"
                aria-label="Download YP Auto Rental on the App Store"
                className="inline-block transition-opacity hover:opacity-80"
              >
                <img
                  loading="lazy"
                  src="/vitalis/assets/6704c5e36b41250d7036305e_App_Store.svg"
                  alt="Download on the App Store"
                  className="h-10 w-auto"
                />
              </a>
              <a
                href={copy.storeHrefs.playStore}
                target="_blank"
                rel="noreferrer"
                aria-label="Get YP Auto Rental on Google Play"
                className="inline-block transition-opacity hover:opacity-80"
              >
                <img
                  loading="lazy"
                  src="/vitalis/assets/6704c5e36b41250d7036305f_Play_Store.svg"
                  alt="Get it on Google Play"
                  className="h-10 w-auto"
                />
              </a>
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:gap-14">
            {columns.map((column) => (
              <div key={column.title} className="space-y-4">
                <h4 className="text-sm font-semibold text-[#0B1F4B]">{column.title}</h4>
                <div className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <FooterLink key={link.label} href={link.href} label={link.label} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-border pt-6">
          <p className="text-sm font-medium text-[#56637A]">
            © 2026 YP Auto Rental LLC · Miami, Florida. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
