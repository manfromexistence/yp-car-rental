import type { Transition, Variants } from "framer-motion";

export const YP_EASE = [0.22, 1, 0.36, 1] as const;

export const YP_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

export const YP_PILL_SPRING: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 36,
};

export const YP_POP_SPRING: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 22,
};

export const YP_SCREEN_VARIANTS: Variants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 24 : -24,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -18 : 18,
  }),
};

export const YP_STEP_VARIANTS: Variants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -14 : 14,
  }),
};

export const YP_SCREEN_ORDER = [
  "splash",
  "onboarding",
  "role-select",
  "sign-up",
  "sign-in",
  "verify-email",
  "profile-setup",
  "customer-home",
  "vehicle-list",
  "vehicle-details",
  "booking-details",
  "payment",
  "confirmation",
  "customer-bookings",
  "customer-chat",
  "customer-profile",
  "staff-home",
  "staff-inspection",
  "admin-home",
  "admin-menu",
] as const;
