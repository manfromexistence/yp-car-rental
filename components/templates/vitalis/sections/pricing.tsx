"use client";

import React from "react";
import { getTemplateCopy } from "../copy";

function PlanCard({ plan }: { plan: { name: string; subtitle: string; price: string; unit: string; cta: string; ctaHref: string; features: string[] } }) {
  return (
    <div className="pricing-box">
      <div className="pricing-title">
        <h4 className="heading-4">{plan.name}</h4>
        <p className="pricing-subtitle">{plan.subtitle}</p>
        <h3 className="heading-3">{plan.price} <span className="body-text-16">{plan.unit}</span>
        </h3>
      </div>
      <a data-w-id="df12e67a-1ff7-629b-9229-95f3476a0de6" href={plan.ctaHref} className="button w-inline-block">
        <div className="button-area">
          <p className="button-text">{plan.cta}</p>
          <div className="button-icon-wrapper">
            <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
            <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
          </div>
        </div>
      </a>
      <div className="pricing-feature-list">
        {plan.features.map((feature) => (
          <div className="single-feature" key={feature}>
            <img src="/vitalis/assets/670cbb7f60395438472a7bcf__Checkbox_base.svg" loading="lazy" alt="" className="checkbox-base"/>
            <p className="body-text-16">{feature}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pricing({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  const [billingCycle, setBillingCycle] = React.useState<"monthly" | "yearly">("monthly");

  return (
    <section className="pricing-plan">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper pricing-plan">
          <div className="pricing-plan-title">
            <div className="headline">
              <p className="label">{copy.pricingLabel}</p>
              <h2 className="heading-2">{copy.pricingHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.pricingDescription}</p>
          </div>
          <div className="pricing-switcher-1">
            <div className="pricing-toggle-1 cursor-pointer">
              <div onClick={() => setBillingCycle("monthly")} data-active={billingCycle === "monthly"} className="monthly">
                <p className="price-by-text">{copy.pricingCycles[0]}</p>
              </div>
              <div onClick={() => setBillingCycle("yearly")} data-active={billingCycle === "yearly"} className="yearly">
                <p className="price-by-text year">{copy.pricingCycles[1]}<br/></p>
              </div>
            </div>
          </div>
          <div hidden={billingCycle !== "monthly"} className="pricing-box-wrapper month">
            {copy.pricingPlans.slice(0, 2).map((plan) => <PlanCard key={plan.name} plan={plan} />)}
          </div>
          <div hidden={billingCycle !== "yearly"} className="pricing-box-wrapper year">
            {copy.pricingPlans.slice(2, 4).map((plan) => <PlanCard key={plan.name} plan={plan} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
