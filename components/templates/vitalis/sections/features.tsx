import React from "react";
import { getTemplateCopy } from "../copy";

export function Features({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  const [first, second, third] = copy.featuresCards;
  return (
    <section className="features">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper features">
          <div className="features-title">
            <div className="headline">
              <p className="label">{copy.featuresLabel}</p>
              <h2 className="heading-2">{copy.featuresHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.featuresDescription}</p>
          </div>
          <div className="features-wrapper">
            <div className="features-card-1">
              <div className="features-1-image-wrapper">
                <img src="/vitalis/assets/67075da93003831becdeb56a_Feature_Image_1__3_.png" loading="lazy" alt="" className="features-image"/>
              </div>
              <div className="features-content">
                <div className="title">
                  <h3 className="heading-3">{first.title}</h3>
                  <p className="body-text-16">{first.body}</p>
                </div>
                <a data-w-id="df12e67a-1ff7-629b-9229-95f3476a0de6" href={first.ctaHref} className="button w-inline-block">
                  <div className="button-area">
                    <p className="button-text">{first.cta}</p>
                    <div className="button-icon-wrapper">
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                    </div>
                  </div>
                </a>
              </div>
            </div>
            <div className="features-card-2">
              <div className="features-content">
                <div className="title">
                  <h3 className="heading-3">{second.title}</h3>
                  <p className="body-text-16">{second.body}</p>
                </div>
                <div className="features-counter-wrapper">
                  {second.counters?.map((counter) => (
                    <div className="counter" key={counter.label}>
                      <h4 className="heading-4">{counter.value}</h4>
                      <p className="counter-text">{counter.label}</p>
                    </div>
                  ))}
                </div>
                <a data-w-id="df12e67a-1ff7-629b-9229-95f3476a0de6" href={second.ctaHref} className="button w-inline-block">
                  <div className="button-area">
                    <p className="button-text">{second.cta}</p>
                    <div className="button-icon-wrapper">
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                    </div>
                  </div>
                </a>
              </div>
              <div className="features-2-image-wrapper">
                <img src="/vitalis/assets/67075da9e56d6e06e994eedf_Feature_Image_3__2_.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.984375px, 924px" srcSet="/vitalis/assets/67075da9e56d6e06e994eedf_Feature_Image_3__2_-p-500.png 500w, /vitalis/assets/67075da9e56d6e06e994eedf_Feature_Image_3__2_.png 924w" alt="" className="features-image"/>
                <img src="/vitalis/assets/67075da826c2f09fcad1efb1_Floating_Card.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.90625px, 939.90625px" srcSet="/vitalis/assets/67075da826c2f09fcad1efb1_Floating_Card-p-500.png 500w, /vitalis/assets/67075da826c2f09fcad1efb1_Floating_Card.png 1036w" alt="" className="floating-card"/>
              </div>
            </div>
            <div className="features-card-3">
              <div className="features-3-image-wrapper">
                <img src="/vitalis/assets/67075da864d23e1f9c003d51_Feature_Image_2__3_.png" loading="lazy" alt="" className="features-image"/>
              </div>
              <div className="features-content">
                <div className="title">
                  <h3 className="heading-3">{third.title}</h3>
                  {third.bullets?.map((bullet) => (
                    <div className="feature-list-item" key={bullet}>
                      <div className="bullet">
                      </div>
                      <p className="feature-list-text">{bullet}</p>
                    </div>
                  ))}
                </div>
                <a data-w-id="df12e67a-1ff7-629b-9229-95f3476a0de6" href={third.ctaHref} className="button w-inline-block">
                  <div className="button-area">
                    <p className="button-text">{third.cta}</p>
                    <div className="button-icon-wrapper">
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon"/>
                      <img src="/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg" loading="lazy" alt="" className="button-right-icon-hover"/>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
