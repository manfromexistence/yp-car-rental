"use client";

import React from "react";
import { getTemplateCopy } from "../copy";

const AVATARS = [
  "/vitalis/assets/670ce64da552590a299f662c_38.png",
  "/vitalis/assets/670510983fbd35e24d3d5d9b_User_1.png",
  "/vitalis/assets/67051098c2110c541aef3eed_User_2.png",
];

export function Testimonials({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  const [activeSlide, setActiveSlide] = React.useState(0);
  const total = copy.testimonials.length;
  const safeSlide = activeSlide % total;

  return (
    <section className="testimonial section-padding">
      <div className="blur-shape-left-5">
      </div>
      <div className="blur-shape-right-5">
      </div>
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper testimonial">
          <div data-delay="4000" data-animation="slide" className="testimonial-slider w-slider" data-autoplay="false" data-easing="ease" data-hide-arrows="false" data-disable-swipe="false" data-autoplay-limit="0" data-nav-spacing="3" data-duration="500" data-infinite="true">
            <div className="mask w-slider-mask overflow-hidden">
              <div style={{ display: "flex", transition: "transform 0.4s ease-in-out", transform: `translateX(-${safeSlide * 100}%)` }}>
                {copy.testimonials.map((review, index) => (
                  <div className="slide w-slide" style={{ flex: "0 0 100%", minWidth: "100%" }} key={review.author}>
                    <div className="slider-testimonial-card">
                      <div className="star-rating">
                        {[0, 1, 2, 3, 4].map((star) => (
                          <img key={star} loading="lazy" src="/vitalis/assets/670ce4297b2d0225cc8738e0_Star_icon.svg" alt="" className="star-icon"/>
                        ))}
                      </div>
                      <div className="testimonial-content-wrapper">
                        <div className="testimonial-content">
                          <img loading="lazy" src="/vitalis/assets/670ce52d4e0b67cd2a281edc_Apple_Store.svg" alt="" className="apple-store"/>
                          <h3 className="heading-3">{review.quote}</h3>
                          <p className="body-text-14">[Read More on the App Store]</p>
                        </div>
                        <div className="testimonial-author">
                          <img loading="lazy" src={AVATARS[index % AVATARS.length]} alt="" className="testimonial-author-image"/>
                          <p className="testimonial-author-name">{review.author}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div onClick={() => setActiveSlide(prev => (prev > 0 ? prev - 1 : total - 1))} className="left-arrow w-slider-arrow-left cursor-pointer">
              <img loading="lazy" src="/vitalis/assets/670ce8210ffec39158b37bb7_chevron-left.svg" alt="" className="chevron-left"/>
            </div>
            <div onClick={() => setActiveSlide(prev => (prev < total - 1 ? prev + 1 : 0))} className="right-arrow w-slider-arrow-right cursor-pointer">
              <img loading="lazy" src="/vitalis/assets/670ce8224cac1ecf27a80c39_chevron-right.svg" alt="" className="chevron-right"/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
