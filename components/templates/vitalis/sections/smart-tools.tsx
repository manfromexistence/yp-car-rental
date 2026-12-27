import React from "react";
import { getTemplateCopy } from "../copy";

export function SmartTools({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="smart-tools">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper smart-tool">
          <div className="smart-tools-title">
            <div className="headline">
              <p className="label">{copy.rolesLabel}</p>
              <h2 className="heading-2">{copy.rolesHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.rolesDescription}</p>
          </div>
          <div className="smart-tools-content">
            {copy.rolesItems.slice(0, 3).map((item, index) => (
              <div className={`circle-content _${index + 1}`} key={item.title}>
                <p className="circle-content-title">{item.title}</p>
                <p className="body-text-14">{item.body}</p>
              </div>
            ))}
            <img src="/vitalis/assets/670c99df0eb39edec244cebd_Circle.svg" loading="lazy" alt="" height="Auto" className="circle-box"/>
            <div className="smart-tools-image">
              <img src="/vitalis/assets/670c99e00e1492df97f508dd_IPhone_Screenshot.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.984375px, 756px" srcSet="/vitalis/assets/670c99e00e1492df97f508dd_IPhone_Screenshot-p-500.png 500w, /vitalis/assets/670c99e00e1492df97f508dd_IPhone_Screenshot.png 756w" alt="" className="i-phone-screenshot"/>
              <div className="hero-image-shadow">
              </div>
            </div>
            {copy.rolesItems.slice(3, 6).map((item, index) => (
              <div className={`circle-content _${index + 4}`} key={item.title}>
                <p className="circle-content-title">{item.title}</p>
                <p className="body-text-14">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
