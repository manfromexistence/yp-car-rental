import React from "react";
import Link from "next/link";
import type { CmsData } from "@/store/cms-store";

export function Cta({ data }: { data: CmsData["cta"] }) {
  return (
    <section className="cta" id="download">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper cta yp-cta">
          <div className="cta-content">
            <div className="title max-width">
              <p className="label">{data.label}</p>
              <h3 className="heading-3">{data.heading}</h3>
              <p className="body-text-16">{data.body}</p>
            </div>
            <div className="yp-cta-actions">
              <div className="download-button-wrapper">
                <a
                  href="https://www.apple.com/app-store/"
                  target="_blank"
                  rel="noreferrer"
                  className="download-button w-inline-block"
                  aria-label="Download YP Auto Rental on the App Store"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    loading="lazy"
                    src="/vitalis/assets/6704c5e36b41250d7036305e_App_Store.svg"
                    alt="Download on the App Store"
                  />
                </a>
                <a
                  href="https://play.google.com/store/apps?hl=en_US"
                  target="_blank"
                  rel="noreferrer"
                  className="download-button w-inline-block"
                  aria-label="Get YP Auto Rental on Google Play"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    loading="lazy"
                    src="/vitalis/assets/6704c5e36b41250d7036305f_Play_Store.svg"
                    alt="Get it on Google Play"
                  />
                </a>
              </div>
              <Link
                href={data.webCtaHref || "/customer?autostart=1"}
                className="button w-inline-block"
              >
                <div className="button-area">
                  <p className="button-text">{data.webCtaLabel}</p>
                </div>
              </Link>
            </div>
            <p className="body-text-14">
              Free to download · 4.9 ★ rating · Miami, FL
            </p>
          </div>

          <div className="yp-qr-card">
            <div className="yp-qr-box">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.qrImage || "/yp/app-qr.svg"}
                alt="QR code to download the YP Auto Rental app"
                width={140}
                height={140}
              />
            </div>
            <div>
              <strong>{data.qrTitle}</strong>
              <span>{data.qrBody}</span>
            </div>
          </div>


        </div>
      </div>
    </section>
  );
}
