import React from "react";
import Link from "next/link";
import { KeyRound, Radar } from "lucide-react";
import type { CmsData } from "@/store/cms-store";
import { Reveal } from "../Reveal";

const ARROW_ICON = "/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg";

export function FeatureOne({ data }: { data: CmsData["howItWorks"] }) {
  const cards = data.cards.filter((card) => card.visible !== false);

  return (
    <section className="feature-1" id="how-it-works">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper feature-1">
          <div className="feature-1-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>
          <div className="feature-1-content">
            {cards.slice(0, 2).map((card, index) => {
              const Icon = index === 0 ? KeyRound : Radar;
              const cardClass =
                index === 0 ? "feature-1-left-content" : "feature-1-right-content";
              return (
                <Reveal key={card.id} className={cardClass} delay={index * 0.06}>
                  <div className="title width-450px">
                    <p className="label">{card.kicker}</p>
                    <h4 className="heading-4">{card.title}</h4>
                    <p className="body-text-16">{card.body}</p>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    loading="lazy"
                    alt={card.title}
                    className="feature-image yp-feature-img"
                  />
                  <span className="yp-feature-meta">
                    <Icon size={14} />
                    {card.badge}
                  </span>
                </Reveal>
              );
            })}
          </div>
          {data.ctaLabel && (
            <Link href={data.ctaHref || "/customer?autostart=1"} className="button w-inline-block">
              <div className="button-area">
                <p className="button-text">{data.ctaLabel}</p>
                <div className="button-icon-wrapper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ARROW_ICON}
                    loading="lazy"
                    alt=""
                    className="button-right-icon"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ARROW_ICON}
                    loading="lazy"
                    alt=""
                    className="button-right-icon-hover"
                  />
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
