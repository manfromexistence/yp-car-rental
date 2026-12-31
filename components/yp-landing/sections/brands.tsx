import React from "react";
import type { CmsData } from "@/store/cms-store";

export function Brands({ data }: { data: CmsData["brands"] }) {
  const items = data.items.filter((item) => item.visible !== false);
  return (
    <section className="brand-section">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper brand">
          <h6 className="heading-6">{data.heading}</h6>
          <div className="brand-logo-wrapper">
            {items.map((item) => (
              <span key={item.id} className="yp-brand-wordmark">
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
