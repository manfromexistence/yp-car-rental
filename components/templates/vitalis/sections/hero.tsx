import React from "react";
import { getTemplateCopy } from "../copy";

export function Hero({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="hero section-padding">
      <div className="blur-shape-left">
      </div>
      <div className="blur-shape-right">
      </div>
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper home-hero">
          <div className="home-hero-title">
            <div className="badge-group">
              <div className="badge">
                <p className="body-text-14 text-neutral-01">New</p>
              </div>
              <div className="badge-text">
                <p className="body-text-14">{copy.heroBadge}</p>
                <img src="/vitalis/assets/670508ba32832a1b45838226_chevron-right.svg" loading="lazy" alt="" className="chevron-right"/>
              </div>
            </div>
            <h1 className="display-heading-1">{copy.heroTitle}</h1>
            <p className="body-text-18 max-width-500">{copy.heroDescription}</p>
            <div className="buttons">
              <a data-w-id="df12e67a-1ff7-629b-9229-95f3476a0de6" href={copy.heroPrimaryHref} className="button w-inline-block">
                <div className="button-area">
                  <p className="button-text">{copy.heroPrimaryCta}</p>
                <div className="button-icon-wrapper">
                  <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                  <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                </div>
              </div>
            </a>
            <a href={copy.featuresCards[0].ctaHref} className="button secondary w-inline-block">
              <div className="button-area">
                <p className="secondary-button-text">{copy.heroSecondaryCta}</p>
              </div>
            </a>
          </div>
        </div>
        <div className="bottom-content">
          <div className="hero-card-left">
            <div className="title">
              <h4 className="heading-4">{copy.heroLeftTitle}</h4>
              <p className="body-text-16">{copy.heroLeftDescription}</p>
            </div>
            <div className="user">
              <div className="users-image">
                <img src="/vitalis/assets/67051098c2110c541aef3eed_User_2.png" loading="lazy" alt="" className="user-image"/>
                <img src="/vitalis/assets/670510983fbd35e24d3d5d93_User_3.png" loading="lazy" alt="" className="user-image _2"/>
                <img src="/vitalis/assets/670510983fbd35e24d3d5d9b_User_1.png" loading="lazy" alt="" className="user-image _2"/>
              </div>
              <div className="active-user">
                <h4 className="heading-4">{copy.heroLeftStat}</h4>
                <p className="body-text-16">{copy.heroLeftStatLabel}</p>
              </div>
            </div>
          </div>
          <div className="hero-image-wrapper">
            <img src="/vitalis/assets/67050d6b59657c8a0a1cffd3_I_Phone.png" loading="lazy" sizes="(max-width: 720px) 100vw, 720px" srcSet="/vitalis/assets/67050d6b59657c8a0a1cffd3_I_Phone-p-500.png 500w, /vitalis/assets/67050d6b59657c8a0a1cffd3_I_Phone.png 720w" alt="" className="i-phone"/>
            <div className="hero-image-shadow">
            </div>
          </div>
          <div className="hero-card-right">
            <div className="trustpilot-rating-icon">
              <img src="/vitalis/assets/6706086685f16a427e1f0058_Group_34616.svg" loading="lazy" alt="" className="star-icon"/>
              <img src="/vitalis/assets/6706086685f16a427e1f0058_Group_34616.svg" loading="lazy" alt="" className="star-icon"/>
              <img src="/vitalis/assets/6706086685f16a427e1f0058_Group_34616.svg" loading="lazy" alt="" className="star-icon"/>
              <img src="/vitalis/assets/6706086685f16a427e1f0058_Group_34616.svg" loading="lazy" alt="" className="star-icon"/>
              <img src="/vitalis/assets/6706086685f16a427e1f0058_Group_34616.svg" loading="lazy" alt="" className="star-icon"/>
            </div>
            <h4 className="heading-4">{copy.heroRightTitle}</h4>
            <p className="body-text-16">{copy.heroRightQuote}</p>
            <div className="line">
            </div>
            <p className="trustpilot-reviewer-name">{copy.heroRightAuthor}</p>
          </div>
        </div>
      </div>
    </div>
    </section>
  );
}
