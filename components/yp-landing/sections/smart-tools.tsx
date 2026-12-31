import React from "react";
import type { CmsData } from "@/store/cms-store";
import { YpPhoneMockup } from "../PhoneMockup";

const POSITIONS = ["_1", "_2", "_3", "_4", "_5", "_6"];

export function SmartTools({ data }: { data: CmsData["roles"] }) {
  const items = data.items.filter((item) => item.visible !== false).slice(0, 6);

  return (
    <section className="smart-tools">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper smart-tool">
          <div className="smart-tools-title">
            <div className="headline">
              <p className="label">{data.label}</p>
              <h2 className="heading-2">{data.heading}</h2>
            </div>
            <p className="body-text-16 width-530px">{data.description}</p>
          </div>
          <div className="smart-tools-content">
            {items.slice(0, 3).map((item, index) => (
              <div key={item.id} className={`circle-content ${POSITIONS[index]}`}>
                <p className="circle-content-title">{item.title}</p>
                <p className="body-text-14">{item.body}</p>
              </div>
            ))}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/vitalis/assets/670c99df0eb39edec244cebd_Circle.svg"
              loading="lazy"
              alt=""
              className="circle-box"
            />
            <div className="smart-tools-image">
              <div className="yp-smart-phone">
                <YpPhoneMockup className="yp-phone-frame--smart" />
              </div>
            </div>
            {items.slice(3, 6).map((item, index) => (
              <div key={item.id} className={`circle-content ${POSITIONS[index + 3]}`}>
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
