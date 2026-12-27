import { Baby, Navigation, ShieldCheck, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SEED_ADD_ONS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import styles from "./rental-info.module.css";

const icons: Record<string, LucideIcon> = {
  full_insurance: ShieldCheck,
  child_seat: Baby,
  gps_nav: Navigation,
};
export function RentalExtras() {
  return (
    <section id="extras" className={styles.extras}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Rental extras</p>
        <h2>Options for your trip</h2>
        <div className={styles.options}>
          {SEED_ADD_ONS.map((option) => {
            const Icon = icons[option.id] ?? Plus;
            return (
              <article key={option.id}>
                <Icon size={24} aria-hidden="true" />
                <div>
                  <h3>{option.name}</h3>
                  <p>{option.description}</p>
                  <strong>
                    {formatCurrency(option.pricePerWeek, false)} <span>/ week</span>
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
        <p className={styles.note}>Choose extras at checkout. A one-week minimum applies.</p>
      </div>
    </section>
  );
}
