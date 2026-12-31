import React from "react";
import {
  Car,
  LifeBuoy,
  MapPin,
  Plane,
  Radar,
  ShieldCheck,
  UserCheck,
  Wifi,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CmsData } from "@/store/cms-store";
import { Reveal } from "../Reveal";

const SERVICE_ICONS: Record<string, LucideIcon> = {
  plane: Plane,
  driver: UserCheck,
  shield: ShieldCheck,
  support: LifeBuoy,
  gps: Radar,
  wifi: Wifi,
  car: Car,
  pin: MapPin,
};

export function Services({ data }: { data: CmsData["services"] }) {
  const items = data.items.filter((item) => item.visible !== false);

  return (
    <section className="yp-services-section" id="services">
      <div className="yp-services-container">
        <div className="yp-services-head">
          <div className="headline">
            <p className="label">{data.label}</p>
            <h2 className="heading-2">{data.heading}</h2>
          </div>
          <p className="body-text-16">{data.description}</p>
        </div>

        {items.length === 0 ? (
          <div className="yp-services-empty">
            No services are currently visible. Add or enable a service in the CMS.
          </div>
        ) : (
          <div className="yp-services-grid">
            {items.map((service, index) => {
              const Icon = SERVICE_ICONS[service.icon] ?? Car;
              return (
                <Reveal key={service.id} delay={Math.min(index, 5) * 0.04}>
                  <article className="yp-service-card">
                    <div className="yp-service-icon">
                      <Icon size={22} />
                    </div>
                    <div className="yp-service-content">
                      <div className="yp-service-title-row">
                        <h3>{service.title}</h3>
                        {service.price && (
                          <span className="yp-service-price">{service.price}</span>
                        )}
                      </div>
                      <p>{service.description}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
