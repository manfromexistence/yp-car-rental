"use client";

import React from "react";
import { BadgeCheck } from "lucide-react";
import type { CmsData } from "@/store/cms-store";

export function Testimonials({ data }: { data: CmsData["testimonials"] }) {
  const reviews = data.items.filter((item) => item.visible !== false);
  const [activeSlide, setActiveSlide] = React.useState(0);
  const safeIndex = reviews.length ? activeSlide % reviews.length : 0;

  const goPrev = () =>
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : Math.max(0, reviews.length - 1)));
  const goNext = () =>
    setActiveSlide((prev) => (prev < reviews.length - 1 ? prev + 1 : 0));

  return (
    <section className="testimonial section-padding">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper testimonial">
          <div className="yp-testimonial-heading">
            <p className="label">{data.label}</p>
            <h2 className="heading-2">{data.heading}</h2>
          </div>
          {reviews.length === 0 ? (
            <p className="body-text-16">No testimonials are currently visible.</p>
          ) : (
            <div className="testimonial-slider">
              <div className="mask w-slider-mask overflow-hidden">
                <div
                  style={{
                    display: "flex",
                    transition: "transform 0.4s ease-in-out",
                    transform: `translateX(-${safeIndex * 100}%)`,
                  }}
                >
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="slide w-slide"
                      style={{ flex: "0 0 100%", minWidth: "100%" }}
                    >
                      <div className="slider-testimonial-card">
                        <div className="star-rating" aria-label="5 out of 5 stars">
                          {[0, 1, 2, 3, 4].map((i) => (
                            <span key={i} className="yp-star">
                              ★
                            </span>
                          ))}
                        </div>
                        <div className="testimonial-content-wrapper">
                          <div className="testimonial-content">
                            <span className="yp-review-badge">
                              App Store · 4.9 ★★★★★
                            </span>
                            <h3 className="heading-3">&ldquo;{review.quote}&rdquo;</h3>
                            <p className="yp-review-verified">
                              <BadgeCheck size={15} />
                              Verified YP Auto Rental customer · Miami, FL
                            </p>
                          </div>
                          <div className="testimonial-author">
                            <span
                              className={`yp-avatar ${
                                review.avatar === "amber"
                                  ? "is-amber"
                                  : review.avatar === "sky"
                                    ? "is-sky"
                                    : ""
                              }`}
                            >
                              {review.initials}
                            </span>
                            <p className="testimonial-author-name">{review.name}</p>
                            <p className="body-text-14">{review.role}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                aria-label="Previous review"
                onClick={goPrev}
                className="left-arrow w-slider-arrow-left cursor-pointer"
                style={{ background: "transparent", border: "1px solid #e5e7eb" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  loading="lazy"
                  src="/vitalis/assets/670ce8210ffec39158b37bb7_chevron-left.svg"
                  alt=""
                  className="chevron-left"
                />
              </button>
              <button
                type="button"
                aria-label="Next review"
                onClick={goNext}
                className="right-arrow w-slider-arrow-right cursor-pointer"
                style={{ background: "transparent", border: "1px solid #e5e7eb" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  loading="lazy"
                  src="/vitalis/assets/670ce8224cac1ecf27a80c39_chevron-right.svg"
                  alt=""
                  className="chevron-right"
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
