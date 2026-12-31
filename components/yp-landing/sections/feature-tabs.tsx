"use client";

import React from "react";
import {
  Car,
  KeyRound,
  Layers,
  Radar,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CmsData } from "@/store/cms-store";

const TAB_ICONS: Record<string, LucideIcon> = {
  key: KeyRound,
  radar: Radar,
  wallet: Wallet,
  layers: Layers,
  shield: ShieldCheck,
  car: Car,
};

export function FeatureTabs({ data }: { data: CmsData["tabs"] }) {
  const items = data.items.filter((item) => item.visible !== false);
  const [activeId, setActiveId] = React.useState(items[0]?.id ?? "");
  const activeTab = items.some((item) => item.id === activeId)
    ? activeId
    : (items[0]?.id ?? "");

  const activeItem = items.find((item) => item.id === activeTab) ?? items[0];

  return (
    <section className="feature-tab section-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper feature-tab">
          <div className="tab-feature-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>
          <div className="tabs">
            <div
              className="feature-tab-menu"
              role="tablist"
              aria-label="YP rental features"
            >
              {items.map((tab) => {
                const Icon = TAB_ICONS[tab.icon] ?? Layers;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`pane-${tab.id}`}
                    onClick={() => setActiveId(tab.id)}
                    className={`feature-tab-item w-inline-block w-tab-link cursor-pointer ${isActive ? "w--current" : ""}`}
                  >
                    <span className="tab-icon yp-tab-icon">
                      <Icon size={21} />
                    </span>
                    <span className="tab-heading">
                      <span className="tab-title">{tab.title}</span>
                      <span className="body-text-16">{tab.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="feature-tabs-content">
              {items.map((tab) => (
                <div
                  key={tab.id}
                  id={`pane-${tab.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${tab.id}`}
                  className={`tab-pane-${tab.id} w-tab-pane ${activeTab === tab.id ? "w--tab-active" : ""}`}
                  style={{ display: activeTab === tab.id ? "block" : "none" }}
                >
                  <div className="yp-tab-visual">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tab.image}
                      loading="lazy"
                      alt={tab.title}
                      className="feature-tab-image yp-tab-img"
                    />
                    <div className="yp-tab-float">
                      <span>{tab.floatLabel}</span>
                      <strong>{tab.floatValue}</strong>
                    </div>
                  </div>
                </div>
              ))}
              {activeItem && items.length === 0 && (
                <p className="body-text-16">No feature tabs are enabled.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
