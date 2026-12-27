import React from "react";
import Link from "next/link";
import { BrandLogo } from "../Brand";
import { getTemplateCopy } from "../copy";

function FooterItem({ href, label }: { href: string; label: string }) {
  if (href.startsWith("#") || href.startsWith("http")) {
    return <a href={href} className="footer-item">{label}</a>;
  }
  return <Link href={href} className="footer-item">{label}</Link>;
}

export function Footer({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="footer section-padding remove-bottom-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div data-w-id="6c26764e-d32e-87d4-e857-f362208b64ca" className="footer-content-wrapper">
          <div className="footer-top">
            <div className="footer-widget-1">
              <BrandLogo branded={branded} className="logo" />
              <p className="body-text-16">{copy.footerDescription}</p>
            </div>
            <div className="footer-items-wrapper">
              {copy.footerColumns.map((column) => (
                <div className="footer-widget-2" key={column.title}>
                  <p className="body-text-16 medium">{column.title}</p>
                  <div className="footer-item-wrapper">
                    {column.links.map((link) => <FooterItem key={link.label} href={link.href} label={link.label} />)}
                  </div>
                </div>
              ))}
              <div className="download-button-wrapper">
                <a href={copy.storeHrefs.appStore} className="download-button w-inline-block">
                  <img loading="lazy" src="/vitalis/assets/6704c5e36b41250d7036305e_App_Store.svg" alt="" className="download-button"/>
                </a>
                <a href={copy.storeHrefs.playStore} className="download-button w-inline-block">
                  <img loading="lazy" src="/vitalis/assets/6704c5e36b41250d7036305f_Play_Store.svg" alt="" className="download-button"/>
                </a>
              </div>
            </div>
          </div>
          <p className="body-text-16 medium">{copy.footerLegal}</p>
      </div>
    </div>
    </section>
  );
}
