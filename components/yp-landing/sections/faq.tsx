"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import type { CmsData } from "@/store/cms-store";

export function Faq({ data }: { data: CmsData["faq"] }) {
  const items = data.items.filter((item) => item.visible !== false);
  const [openId, setOpenId] = React.useState<string | null>(items[0]?.id ?? null);

  return (
    <section className="yp-faq-section section-padding" id="faq">
      <div className="yp-faq-container">
        <div className="yp-faq-head">
          <div className="headline">
            <p className="label">{data.label}</p>
            <h2 className="heading-2">{data.heading}</h2>
          </div>
          <p className="body-text-16">{data.description}</p>
        </div>
        <div className="yp-faq-list">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className={`yp-faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="yp-faq-question"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                >
                  <span>{item.question}</span>
                  <ChevronDown size={18} className="yp-faq-chevron" />
                </button>
                {isOpen && <p className="yp-faq-answer">{item.answer}</p>}
              </div>
            );
          })}
          {items.length === 0 && <p className="body-text-16">No FAQ items are currently visible.</p>}
        </div>
      </div>
    </section>
  );
}
