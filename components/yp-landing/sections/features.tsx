import React from "react";
import Link from "next/link";
import { Radar } from "lucide-react";
import type { CmsData } from "@/store/cms-store";
import { Reveal } from "../Reveal";

const ARROW_ICON = "/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg";

function ArrowButton({ href, label }: { href: string; label: string }) {
  if (!label) return null;
  return (
    <Link href={href || "#"} className="button w-inline-block">
      <div className="button-area">
        <p className="button-text">{label}</p>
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
  );
}

export function Features({ data }: { data: CmsData["bento"] }) {
  const cards = data.cards.filter((card) => card.visible !== false);

  return (
    <section className="features">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper features">
          <div className="features-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>
          <div className="features-wrapper">
            {cards.map((card, index) => {
              const imageFirst = index % 2 === 0;
              const cardClass = imageFirst ? "features-card-1" : "features-card-2";
              const imageWrapperClass = imageFirst
                ? "features-1-image-wrapper"
                : "features-2-image-wrapper";
              const bullets = card.bullets ?? [];
              return (
                <Reveal key={card.id} className={cardClass} delay={index * 0.04}>
                  {imageFirst && (
                    <div className={imageWrapperClass}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.image}
                        loading="lazy"
                        alt={card.title}
                        className="features-image yp-bento-img"
                      />
                    </div>
                  )}
                  <div className="features-content">
                    <div className="title">
                      <h3 className="heading-3">{card.title}</h3>
                      <p className="body-text-16">{card.body}</p>
                      {bullets.map((bullet) => (
                        <div key={bullet} className="feature-list-item">
                          <div className="bullet" />
                          <p className="feature-list-text">{bullet}</p>
                        </div>
                      ))}
                    </div>
                    {(card.statAValue || card.statBValue) && (
                      <div className="features-counter-wrapper">
                        {card.statAValue && (
                          <div className="counter">
                            <h4 className="heading-4">{card.statAValue}</h4>
                            <p className="counter-text">{card.statALabel}</p>
                          </div>
                        )}
                        {card.statBValue && (
                          <div className="counter">
                            <h4 className="heading-4">{card.statBValue}</h4>
                            <p className="counter-text">{card.statBLabel}</p>
                          </div>
                        )}
                      </div>
                    )}
                    <ArrowButton href={card.ctaHref} label={card.ctaLabel} />
                  </div>
                  {!imageFirst && (
                    <div className={imageWrapperClass}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.image}
                        loading="lazy"
                        alt={card.title}
                        className="features-image yp-bento-img"
                      />
                      {card.floatTitle && (
                        <div className="yp-live-card">
                          <span className="yp-live-dot">
                            <Radar size={17} />
                          </span>
                          <div>
                            <strong>{card.floatTitle}</strong>
                            <span>{card.floatBody}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
