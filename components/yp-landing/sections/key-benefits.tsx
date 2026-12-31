import React from "react";
import type { CmsData } from "@/store/cms-store";
import { Reveal } from "../Reveal";

const PILLAR_ICONS: Record<string, string> = {
  key: "/vitalis/assets/67077e69606d868d79f88bf8_wallet-add.svg",
  radar: "/vitalis/assets/67077e69b5eba3947d433c03_coin.svg",
  wallet: "/vitalis/assets/67077e6a1bcc949db891767a_card-pos.svg",
  shield: "/vitalis/assets/67077e69606d868d79f88bf8_wallet-add.svg",
};

export function KeyBenefits({ data }: { data: CmsData["pillars"] }) {
  const items = data.items.filter((item) => item.visible !== false);
  return (
    <section className="key-benefits section-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper key-benefit">
          <div className="inner-hero-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>
          <div className="key-benefits-wrapper">
            {items.map((item, index) => (
              <Reveal
                key={item.id}
                className={`single-key-feature ${index === 1 ? "dashed-border" : ""}`}
                delay={index * 0.05}
              >
                <div className="icon-wrapper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PILLAR_ICONS[item.icon] ?? PILLAR_ICONS.key}
                    loading="lazy"
                    alt=""
                    className="icon"
                  />
                </div>
                <div className="title">
                  <h5 className="key-feature-title">{item.title}</h5>
                  <p className="body-text-16">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
