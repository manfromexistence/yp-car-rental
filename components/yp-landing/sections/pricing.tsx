"use client";

import React from "react";
import Link from "next/link";
import type { CmsData, CmsPricingPlan } from "@/store/cms-store";
import { Reveal } from "../Reveal";

const ARROW_ICON = "/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg";
const CHECK_ICON = "/vitalis/assets/670cbb7f60395438472a7bcf__Checkbox_base.svg";

function PlanCard({ plan }: { plan: CmsPricingPlan }) {
  return (
    <div className={`pricing-box ${plan.featured ? "yp-pricing-featured" : ""}`}>
      <div className="pricing-title">
        {plan.badge && <span className="yp-pricing-badge">{plan.badge}</span>}
        <h4 className="heading-4">{plan.name}</h4>
        <p className="pricing-subtitle">{plan.subtitle}</p>
        <h3 className="heading-3">
          {plan.price} <span className="body-text-16">{plan.unit}</span>
        </h3>
      </div>
      <Link href="/customer?autostart=1" className="button w-inline-block">
        <div className="button-area">
          <p className="button-text">{plan.ctaLabel}</p>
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
      <div className="pricing-feature-list">
        {plan.features.map((feature) => (
          <div key={feature} className="single-feature">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={CHECK_ICON}
              loading="lazy"
              alt=""
              className="checkbox-base"
            />
            <p className="body-text-16">{feature}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pricing({ data }: { data: CmsData["pricing"] }) {
  const [cycle, setCycle] = React.useState<"weekly" | "daily">("weekly");
  const weekly = data.plans.filter((p) => p.cycle === "weekly" && p.visible !== false);
  const daily = data.plans.filter((p) => p.cycle === "daily" && p.visible !== false);

  return (
    <section className="pricing-plan" id="pricing">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper pricing-plan">
          <div className="pricing-plan-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>

          <div className="pricing-switcher-1">
            <div className="pricing-toggle-1">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setCycle("weekly")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setCycle("weekly");
                }}
                data-active={cycle === "weekly"}
                className="monthly"
              >
                <p className="price-by-text">Weekly</p>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setCycle("daily")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setCycle("daily");
                }}
                data-active={cycle === "daily"}
                className="yearly"
              >
                <p className="price-by-text year">Daily</p>
              </div>
            </div>

            <div hidden={cycle !== "weekly"} className="pricing-box-wrapper month">
              {weekly.length === 0 ? (
                <p className="body-text-16">No weekly plans are currently visible.</p>
              ) : (
                weekly.map((plan, index) => (
                  <Reveal key={plan.id} delay={index * 0.05}>
                    <PlanCard plan={plan} />
                  </Reveal>
                ))
              )}
            </div>

            <div hidden={cycle !== "daily"} className="pricing-box-wrapper year">
              {daily.length === 0 ? (
                <p className="body-text-16">No daily plans are currently visible.</p>
              ) : (
                daily.map((plan, index) => (
                  <Reveal key={plan.id} delay={index * 0.05}>
                    <PlanCard plan={plan} />
                  </Reveal>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
