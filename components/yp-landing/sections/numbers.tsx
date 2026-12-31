import React from "react";
import type { CmsData } from "@/store/cms-store";
import { Reveal } from "../Reveal";

export function Numbers({ data }: { data: CmsData["metrics"] }) {
  const counters = data.counters.filter((counter) => counter.visible !== false);
  return (
    <section className="numbers section-padding remove-top-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper number">
          <Reveal className="text-content number">
            <div className="title">
              <div className="headline">
                <p className="label">{data.label}</p>
                <h3 className="heading-3">{data.heading}</h3>
              </div>
              <p className="body-text-16">{data.description}</p>
            </div>
            <div className="counters-wrapper">
              {counters.map((counter) => (
                <div key={counter.id} className="counter">
                  <h4 className="heading-4">{counter.value}</h4>
                  <p className="counter-text">{counter.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal className="image-box number" delay={0.08}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.image || "/images/bmw-x5.jpg"}
              loading="lazy"
              alt="YP Auto Rental Miami fleet vehicle"
              className="image-10"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
