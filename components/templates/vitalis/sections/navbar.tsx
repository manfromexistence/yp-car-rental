"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "../Brand";
import { getTemplateCopy } from "../copy";

export function Navbar({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <section className="navigation position">
      <div className="header">
        <div data-animation="default" data-collapse="medium" data-duration="400" data-easing="ease" data-easing2="ease" role="banner" className="navbar w-nav">
          <div className="nav-container position-relative">
            <div className="navbar-wrapper">
              <BrandLogo branded={branded} className="navbar-brand w-nav-brand w--current" />
              <nav role="navigation" className={`nav-menu-wrapper w-nav-menu ${mobileMenuOpen ? "w--open" : ""}`} style={mobileMenuOpen ? { display: "block" } : undefined}>
                <ul role="list" className="nav-menu w-list-unstyled">
                  {copy.navLinks.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="nav-item">{link.label}</Link>
                    </li>
                  ))}
                  <li className="mobile-margin-top-10">
                    <Link href={copy.navCtaHref} className="button w-inline-block">
                      <div className="button-area">
                        <p className="button-text">{copy.cta}</p>
                      <div className="button-icon-wrapper">
                        <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                        <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                      </div>
                    </div>
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="navbar-button">
              <Link href={copy.navCtaHref} className="button w-inline-block">
                <div className="button-area">
                  <p className="button-text">{copy.cta}</p>
                <div className="button-icon-wrapper">
                  <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                  <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                </div>
              </div>
            </Link>
          </div>
          <div onClick={() => setMobileMenuOpen(v => !v)} className={`menu-button w-nav-button ${mobileMenuOpen ? "w--open" : ""}`}>
            <div data-w-id="e4ce0e79-e1dd-573a-c72c-1fac6954b19c" className="menu-icon-wrapper">
              <img loading="lazy" src="/vitalis/assets/6704c5e36b41250d7036303e_menu.svg" alt="" className="menu-icon"/>
              <img loading="lazy" src="/vitalis/assets/6704c5e36b41250d7036303f_x.svg" alt="" className="x-icon"/>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
    </section>
  );
}
