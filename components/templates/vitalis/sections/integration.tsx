import React from "react";
import { getTemplateCopy } from "../copy";

const ROW_ONE = [
  "670cac219b68e610db000940_Icon.svg",
  "670cac21b2fead7c968a8986_Polygon_1.svg",
  "670cac21076d934fb64ca517_Icon__1_.svg",
  "670cac21377301081706f4c0_Subtract.svg",
  "670cac20526b707d50499db9_Vector.svg",
  "670cac202cbb453c66978ea9_Icon__2_.svg",
  "670cac21b2fead7c968a8986_Polygon_1.svg",
  "670cac205e202331a95df863_Subtract__1_.svg",
];
const ROW_TWO = [
  "670cad040eb39edec253711f_Subtract__2_.svg",
  "670cad040ba578ce6fb9671f_Icon__3_.svg",
  "670cac202cbb453c66978ea9_Icon__2_.svg",
  "670cad045947824a1a5e26e0_Icon__4_.svg",
  "670cac219b68e610db000940_Icon.svg",
  "670cad0423deffa700a57dfb_Icon__5_.svg",
  "670cac21076d934fb64ca517_Icon__1_.svg",
];

export function Integration({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="integration section-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper integration">
          <div className="integration-title">
            <div className="headline">
              <p className="label">{copy.integrationLabel}</p>
              <h2 className="heading-2">{copy.integrationHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.integrationDescription}</p>
          </div>
          <div className="integration-brand-wrapper">
            <div className="integration-brand-wrapper-row">
              {ROW_ONE.map((file, index) => (
                <div className="integration-logo" key={`${file}-${index}`}>
                  <img src={`/vitalis/assets/${file}`} loading="lazy" alt="" className="integration-logo-image"/>
                </div>
              ))}
            </div>
            <div className="integration-brand-wrapper-row">
              {ROW_TWO.map((file, index) => (
                <div className="integration-logo" key={`${file}-${index}`}>
                  <img src={`/vitalis/assets/${file}`} loading="lazy" alt="" className="integration-logo-image"/>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="blur-shape-left-4">
      </div>
      <div className="blur-shape-right-4">
      </div>
    </section>
  );
}
