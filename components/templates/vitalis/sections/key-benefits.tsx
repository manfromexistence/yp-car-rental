import React from "react";
import { getTemplateCopy } from "../copy";

export function KeyBenefits({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="key-benefits section-padding">
      <div className="blur-shape-left-3">
      </div>
      <div className="blur-shape-right-3">
      </div>
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper key-benefit">
          <div className="inner-hero-title">
            <div className="headline">
              <p className="label">{copy.pillarsLabel}</p>
              <h2 className="heading-2">{copy.pillarsHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.pillarsDescription}</p>
          </div>
          <div className="key-benefits-wrapper">
            {copy.pillarsItems.map((item, index) => (
              <div className={`single-key-feature ${index === 1 ? "dashed-border" : ""}`} key={item.title}>
                <div className="icon-wrapper">
                  <img src={["/vitalis/assets/67077e69606d868d79f88bf8_wallet-add.svg", "/vitalis/assets/67077e69b5eba3947d433c03_coin.svg", "/vitalis/assets/67077e6a1bcc949db891767a_card-pos.svg"][index]} loading="lazy" alt="" className="icon"/>
                </div>
                <div className="title">
                  <h5 className="key-feature-title">{item.title}</h5>
                  <p className="body-text-16">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
