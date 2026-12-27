import React from "react";
import Link from "next/link";
import type { CmsData } from "@/store/cms-store";
import { YpBrandLogo } from "../Logo";

function FooterLinkItem({ href, label, className }: { href: string; label: string; className: string }) {
  if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={className} target="_blank" rel="noreferrer">
        {label}
      </a>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href || "/"} className={className}>
      {label}
    </Link>
  );
}

function storeUrl(value: string | undefined, android: boolean) {
  const fallback = android
    ? "https://play.google.com/store/apps?hl=en_US"
    : "https://www.apple.com/app-store/";
  if (!value) return fallback;
  try {
    const url = new URL(value);
    const stores = android ? ["play.google.com"] : ["apps.apple.com", "www.apple.com"];
    if (url.protocol === "https:" && stores.includes(url.hostname)) return url.href;
  } catch {
    // A partially typed CMS link should not break the preview.
  }
  return fallback;
}

export function Footer({ data, brand }: { data: CmsData["footer"]; brand: CmsData["brand"] }) {
  const columns = data.columns
    .map((column) => ({
      ...column,
      links: column.links.filter((link) => link.visible !== false),
    }))
    .filter((column) => column.links.length > 0);

  return (
    <footer className="yp-compact-footer">
      <div className="yp-footer-row">
        <div className="yp-footer-contact">
          <YpBrandLogo brand={brand} />
          <p>{brand.address}</p>
          <a href={`tel:${brand.phone.replace(/[^+0-9]/g, "")}`}>{brand.phone}</a>
          <div className="yp-download-links" role="group" aria-label="Download the app">
            <a href={storeUrl(data.appStoreUrl, false)} target="_blank" rel="noopener noreferrer">
              <img
                width="182"
                height="59"
                src="/vitalis/assets/6704c5e36b41250d7036305e_App_Store.svg"
                alt="Download on the App Store for iOS"
              />
            </a>
            <a href={storeUrl(data.playStoreUrl, true)} target="_blank" rel="noopener noreferrer">
              <img
                width="195"
                height="59"
                src="/vitalis/assets/6704c5e36b41250d7036305f_Play_Store.svg"
                alt="Get it on Google Play for Android"
              />
            </a>
          </div>
        </div>
        {columns.map((column) => (
          <div key={column.id}>
            <h3>{column.title}</h3>
            {column.links.map((link) => (
              <FooterLinkItem
                key={link.id}
                href={link.href}
                label={link.label}
                className="yp-footer-link"
              />
            ))}
          </div>
        ))}
      </div>
      <p>{data.legalText}</p>
    </footer>
  );
}
