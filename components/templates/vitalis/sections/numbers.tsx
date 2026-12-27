import React from "react";
import { getTemplateCopy } from "../copy";

export function Numbers({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="numbers section-padding remove-top-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper number">
          <div className="text-content number">
            <div className="title">
              <div className="headline">
                <p className="label">{copy.numbersLabel}</p>
                <h3 className="heading-3">{copy.numbersHeading}</h3>
              </div>
              <p className="body-text-16">{copy.numbersDescription}</p>
            </div>
            <div className="counters-wrapper">
              {copy.numbersCounters.map((counter) => (
                <div className="counter" key={counter.label}>
                  <h4 className="heading-4">{counter.value}</h4>
                  <p className="counter-text">{counter.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="image-box number">
            <img src="/vitalis/assets/670616c8c25356587851e426_Number_Image.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.984375px, 924px" srcSet="/vitalis/assets/670616c8c25356587851e426_Number_Image-p-500.png 500w, /vitalis/assets/670616c8c25356587851e426_Number_Image.png 924w" alt="" className="image-10"/>
          </div>
        </div>
      </div>
    </section>
  );
}
