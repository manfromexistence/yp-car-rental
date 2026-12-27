import React from "react";
import { getTemplateCopy } from "../copy";

export function FeatureOne({ branded = false }: { branded?: boolean }) {
  const copy = getTemplateCopy(branded);
  return (
    <section className="feature-1">
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper feature-1">
          <div className="feature-1-title">
            <div className="headline">
              <p className="label">{copy.featureOneLabel}</p>
              <h2 className="heading-2">{copy.featureOneHeading}</h2>
            </div>
            <p className="body-text-16 width-530px">{copy.featureOneDescription}</p>
          </div>
          <div className="feature-1-content">
            <div className="feature-1-left-content">
              <div className="title width-450px">
                <p className="label">{copy.featureOneCards[0].kicker}</p>
                <h4 className="heading-4">{copy.featureOneCards[0].title}</h4>
                <p className="body-text-16">{copy.featureOneCards[0].body}</p>
              </div>
              <img src="/vitalis/assets/670616e95f69a857cc869752_Feature_Image_2__2_.png" loading="lazy" alt="" className="feature-image"/>
            </div>
            <div className="feature-1-right-content">
              <div className="title width-450px">
                <p className="label">{copy.featureOneCards[1].kicker}</p>
                <h4 className="heading-4">{copy.featureOneCards[1].title}</h4>
                <p className="body-text-16">{copy.featureOneCards[1].body}</p>
              </div>
              <img src="/vitalis/assets/670616e948bab558b57dc65e_Feature_Image_1__2_.png" loading="lazy" sizes="(max-width: 767px) 100vw, (max-width: 991px) 727.984375px, 939.984375px" srcSet="/vitalis/assets/670616e948bab558b57dc65e_Feature_Image_1__2_-p-500.png 500w, /vitalis/assets/670616e948bab558b57dc65e_Feature_Image_1__2_.png 1000w" alt="" className="feature-image"/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
