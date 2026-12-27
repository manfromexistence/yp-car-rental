import { SEED_VEHICLES } from "@/lib/mock-data";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type CmsCategory = "SUV" | "Sedan" | "Luxury" | "Truck";

export interface CmsLink {
  id: string;
  label: string;
  href: string;
  visible?: boolean;
}

export interface CmsFleetVehicle {
  id: string;
  name: string;
  subtitle: string;
  category: CmsCategory;
  year: number;
  hourlyPrice?: number;
  monthlyPrice?: number;
  securityDeposit?: number;
  cancellation?: string;
  pricePerDay: number;
  weeklyPrice: number;
  rating: number;
  reviews: number;
  seats: number;
  transmission: string;
  fuel: string;
  mpg: number;
  image: string;
  status: "Available" | "Rented" | "Maintenance";
  plate: string;
  visible: boolean;
}

export interface CmsService {
  id: string;
  icon: string;
  title: string;
  description: string;
  price: string;
  visible: boolean;
}

export interface CmsCounter {
  id: string;
  value: string;
  label: string;
  visible: boolean;
}

export interface CmsBrandItem {
  id: string;
  label: string;
  visible: boolean;
}

export interface CmsTabItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  image: string;
  floatLabel: string;
  floatValue: string;
  visible: boolean;
}

export interface CmsBentoCard {
  id: string;
  title: string;
  body: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  visible: boolean;
  statAValue?: string;
  statALabel?: string;
  statBValue?: string;
  statBLabel?: string;
  floatTitle?: string;
  floatBody?: string;
  bullets?: string[];
}

export interface CmsPillar {
  id: string;
  icon: string;
  title: string;
  body: string;
  visible: boolean;
}

export interface CmsRolePoint {
  id: string;
  title: string;
  body: string;
  visible: boolean;
}

export interface CmsLocationItem {
  id: string;
  label: string;
  icon: string;
  visible: boolean;
}

export interface CmsPricingPlan {
  id: string;
  cycle: "weekly" | "daily";
  name: string;
  subtitle: string;
  price: string;
  unit: string;
  features: string[];
  ctaLabel: string;
  featured: boolean;
  badge: string;
  visible: boolean;
}

export interface CmsTestimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  initials: string;
  avatar: "blue" | "amber" | "sky";
  visible: boolean;
}

export interface CmsFaqItem {
  id: string;
  question: string;
  answer: string;
  visible: boolean;
}

export interface CmsFooterColumn {
  id: string;
  title: string;
  links: CmsLink[];
}

export interface CmsHowItWorksCard {
  id: string;
  kicker: string;
  title: string;
  body: string;
  image: string;
  badge: string;
  visible: boolean;
}

export interface CmsData {
  brand: {
    logoText: string;
    name: string;
    tagline: string;
    accentColor: string;
    phone: string;
    address: string;
  };
  navbar: {
    links: CmsLink[];
    openAppLabel: string;
    openAppHref: string;
    adminLabel: string;
    adminHref: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    primaryCtaHref: string;
    secondaryCta: string;
    secondaryCtaHref: string;
    image: string;
    leftCardTitle: string;
    leftCardBody: string;
    leftStatValue: string;
    leftStatLabel: string;
    rightCardTitle: string;
    rightCardQuote: string;
    rightCardAuthor: string;
  };
  quickSearch: {
    pickupLabel: string;
    pickupLocation: string;
    pickupDateLabel: string;
    pickupDate: string;
    returnDateLabel: string;
    returnDate: string;
    classLabel: string;
    vehicleClass: string;
    rentLabel: string;
    airportLabel: string;
    airportLocation: string;
    ctaLabel: string;
  };
  brands: {
    heading: string;
    items: CmsBrandItem[];
  };
  metrics: {
    label: string;
    heading: string;
    description: string;
    image: string;
    counters: CmsCounter[];
  };
  fleet: {
    label: string;
    heading: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
    vehicles: CmsFleetVehicle[];
  };
  services: {
    label: string;
    heading: string;
    description: string;
    items: CmsService[];
  };
  howItWorks: {
    label: string;
    heading: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
    cards: CmsHowItWorksCard[];
  };
  tabs: {
    label: string;
    heading: string;
    description: string;
    items: CmsTabItem[];
  };
  bento: {
    label: string;
    heading: string;
    description: string;
    cards: CmsBentoCard[];
  };
  pillars: {
    label: string;
    heading: string;
    description: string;
    items: CmsPillar[];
  };
  roles: {
    label: string;
    heading: string;
    description: string;
    items: CmsRolePoint[];
  };
  locations: {
    label: string;
    heading: string;
    description: string;
    note: string;
    items: CmsLocationItem[];
  };
  pricing: {
    label: string;
    heading: string;
    description: string;
    plans: CmsPricingPlan[];
  };
  testimonials: {
    label: string;
    heading: string;
    items: CmsTestimonial[];
  };
  faq: {
    label: string;
    heading: string;
    description: string;
    items: CmsFaqItem[];
  };
  cta: {
    label: string;
    heading: string;
    body: string;
    webCtaLabel: string;
    webCtaHref: string;
    qrImage: string;
    qrTitle: string;
    qrBody: string;
  };
  footer: {
    appStoreUrl?: string;
    playStoreUrl?: string;
    description: string;
    columns: CmsFooterColumn[];
    legalText: string;
  };
}

/* -------------------------------------------------------------------------- */
/*  Image presets (verified local files in public/images/)                    */
/* -------------------------------------------------------------------------- */

export const IMAGE_PRESETS = [
  { label: "Mercedes at night (hero)", value: "/images/splash-hero.jpg" },
  { label: "BMW X5", value: "/images/bmw-x5.jpg" },
  { label: "Jeep Grand Cherokee", value: "/images/jeep-grand-cherokee.jpg" },
  { label: "Mercedes-Benz E-Class", value: "/images/mercedes-eclass.jpg" },
  { label: "Nissan Altima", value: "/images/nissan-altima.jpg" },
  { label: "Hyundai Kona", value: "/images/hyundai-kona.jpg" },
  { label: "Toyota Camry", value: "/images/toyota-camry.jpg" },
  { label: "Ford F-150", value: "/images/ford-f150.jpg" },
  { label: "QR code (app download)", value: "/yp/app-qr.svg" },
];

/* -------------------------------------------------------------------------- */
/*  Defaults                                                                  */
/* -------------------------------------------------------------------------- */

const DAY_MS = 24 * 60 * 60 * 1000;

function fromSeedVehicles(): CmsFleetVehicle[] {
  return SEED_VEHICLES.map((v) => ({
    id: v.id,
    name: v.name,
    subtitle: v.subtitle,
    category: v.category,
    year: v.year,
    pricePerDay: Math.round((v.weeklyPrice / 7 + Number.EPSILON) * 100) / 100,
    weeklyPrice: v.weeklyPrice,
    rating: v.rating,
    reviews: v.reviews,
    seats: v.seats,
    transmission: v.transmission,
    fuel: v.fuel,
    mpg: v.mpg,
    image: v.imageUrl,
    status: v.status,
    plate: v.plate,
    visible: true,
  }));
}

export const DEFAULT_CMS_DATA: CmsData = {
  brand: {
    logoText: "YP",
    name: "YP Auto Rental",
    tagline: "MIAMI, FLORIDA",
    accentColor: "#1D5BFF",
    phone: "+1 (305) 555-0100",
    address: "Miami International Airport Hub, Miami, FL",
  },
  navbar: {
    links: [
      { id: "nav-fleet", label: "Fleet", href: "#fleet", visible: true },
      { id: "nav-extras", label: "Extras", href: "#extras", visible: true },
      { id: "nav-locations", label: "Locations", href: "#locations", visible: true },
      { id: "nav-faq", label: "FAQ", href: "#faq", visible: true },
      { id: "nav-contact", label: "Contact", href: "/contact/", visible: true },
    ],
    openAppLabel: "Open App",
    openAppHref: "/customer?autostart=1",
    adminLabel: "Admin",
    adminHref: "/admin",
  },
  hero: {
    badge: "Miami, Florida",
    headline: "Skip the counter. Drive Miami in 60 seconds.",
    subheadline:
      "Choose your car, compare daily and weekly rates, and arrange pickup in Miami or at the airport.",
    primaryCta: "Book a Car",
    primaryCtaHref: "/fleet",
    secondaryCta: "Explore Fleet",
    secondaryCtaHref: "#fleet",
    image: "/images/splash-hero.jpg",
    leftCardTitle: "60-Second Digital Check-In",
    leftCardBody:
      "Verify your license, e-sign your agreement and unlock your car from your phone—no counter queue at MIA.",
    leftStatValue: "2,400+",
    leftStatLabel: "Miami rentals completed",
    rightCardTitle: "Miami's cleanest fleet",
    rightCardQuote:
      "Curbside pickup at MIA took under four minutes. The Jeep Grand Cherokee was spotless and priced honestly.",
    rightCardAuthor: "Elena Morales · Brickell, Miami",
  },
  quickSearch: {
    pickupLabel: "Pickup location",
    pickupLocation: "Miami, FL",
    pickupDateLabel: "Pickup date",
    pickupDate: "2027-01-10",
    returnDateLabel: "Return date",
    returnDate: "2027-01-17",
    classLabel: "Vehicle class",
    vehicleClass: "All",
    rentLabel: "Rent a Car",
    airportLabel: "Airport Pickup",
    airportLocation: "Miami Intl Airport (MIA)",
    ctaLabel: "Search Fleet",
  },
  brands: {
    heading:
      "Studio-maintained vehicles from the world's most trusted automakers — ready across Miami-Dade",
    items: [
      { id: "brand-nissan", label: "NISSAN", visible: true },
      { id: "brand-jeep", label: "JEEP", visible: true },
      { id: "brand-hyundai", label: "HYUNDAI", visible: true },
      { id: "brand-bmw", label: "BMW", visible: true },
      { id: "brand-toyota", label: "TOYOTA", visible: true },
      { id: "brand-ford", label: "FORD", visible: true },
      { id: "brand-mercedes", label: "MERCEDES-BENZ", visible: true },
    ],
  },
  metrics: {
    label: "MIAMI BY THE NUMBERS",
    heading: "Studio-Maintained Cars. Transparent Weekly Rates.",
    description:
      "Every YP Auto Rental vehicle is detailed, inspected and connected to our live Miami operations desk—so your keys are ready when you land.",
    image: "/images/bmw-x5.jpg",
    counters: [
      { id: "counter-1", value: "60 sec", label: "Average digital check-in from phone to keys", visible: true },
      { id: "counter-2", value: "$0", label: "Hidden fees — taxes and mileage shown upfront", visible: true },
    ],
  },
  fleet: {
    label: "OUR FLEET",
    heading: "Find your ride",
    description:
      "Compare daily rates and choose a vehicle for your trip.",
    ctaLabel: "View full fleet",
    ctaHref: "/fleet",
    vehicles: fromSeedVehicles(),
  },
  services: {
    label: "SERVICES & ADD-ONS",
    heading: "Everything You Need for the Perfect Miami Drive",
    description:
      "Book airport meet-and-greet, chauffeur, protection and connectivity add-ons upfront—no counter upsells, no surprises.",
    items: [
      {
        id: "svc-airport",
        icon: "plane",
        title: "Airport Pickup",
        description: "Meet-and-greet curbside at MIA arrivals or PortMiami with your keys ready in 60 seconds.",
        price: "Free on weekly rentals",
        visible: true,
      },
      {
        id: "svc-chauffeur",
        icon: "driver",
        title: "Chauffeur Service",
        description: "Professional bilingual Miami driver for meetings, nightlife or executive airport transfers.",
        price: "From $65 / day",
        visible: true,
      },
      {
        id: "svc-insurance",
        icon: "shield",
        title: "Full Insurance",
        description: "$0 deductible collision, theft and glass protection with 24-hour claim support.",
        price: "$49 / week",
        visible: true,
      },
      {
        id: "svc-roadside",
        icon: "support",
        title: "24/7 Roadside Assistance",
        description: "Flat tires, jump starts, lockouts and towing across Florida—one tap from the YP app.",
        price: "Included 24/7",
        visible: true,
      },
      {
        id: "svc-gps",
        icon: "gps",
        title: "GPS Navigation & Wi-Fi",
        description: "Dedicated offline navigation unit with a portable 5G Wi-Fi hotspot for the whole trip.",
        price: "$19 / week",
        visible: true,
      },
    ],
  },
  howItWorks: {
    label: "YP RENTAL PLATFORM",
    heading: "From Booking to Keys in Under a Minute",
    description:
      "Digital check-in and live fleet telemetry keep every YP Auto Rental trip moving—no paperwork, no surprise fees, no waiting.",
    ctaLabel: "Start Digital Check-In",
    ctaHref: "/customer?autostart=1",
    cards: [
      {
        id: "hiw-checkin",
        kicker: "60-SECOND DIGITAL CHECK-IN",
        title: "Scan. Verify. Drive.",
        body: "Verify your license, sign your rental agreement and unlock your car from the YP app. Pick up curbside at MIA or walk straight out of our Brickell hub.",
        image: "/images/jeep-grand-cherokee.jpg",
        badge: "Digital contract + keyless unlock",
        visible: true,
      },
      {
        id: "hiw-gps",
        kicker: "LIVE GPS & FLEET TELEMETRY",
        title: "Every Car Connected. Every Mile Visible.",
        body: "Real-time location, mileage, fuel and speed stream from every YP vehicle to our Miami operations desk—so roadside help and extensions are always one tap away.",
        image: "/images/mercedes-eclass.jpg",
        badge: "Live GPS, speed, fuel and mileage",
        visible: true,
      },
    ],
  },
  tabs: {
    label: "THE YP RENTAL SUITE",
    heading: "Designed for Effortless Miami Rentals",
    description:
      "Digital paperwork, connected vehicles and honest pricing unify into one simple experience from booking to drop-off.",
    items: [
      {
        id: "tab-checkin",
        icon: "key",
        title: "60-Second Digital Check-In",
        description: "Verify your license, sign your contract and unlock your car from your phone—no counter visit required.",
        image: "/images/bmw-x5.jpg",
        floatLabel: "Average check-in",
        floatValue: "60 seconds",
        visible: true,
      },
      {
        id: "tab-gps",
        icon: "radar",
        title: "Live GPS & Fleet Telemetry",
        description: "Real-time location, speed, fuel and mileage streamed from every YP vehicle to our Miami operations desk.",
        image: "/images/jeep-grand-cherokee.jpg",
        floatLabel: "Connected fleet",
        floatValue: "100% live GPS",
        visible: true,
      },
      {
        id: "tab-fees",
        icon: "wallet",
        title: "Zero Hidden Fees",
        description: "Every rate includes unlimited Florida mileage, upfront taxes and clear protection options—no surprises at return.",
        image: "/images/mercedes-eclass.jpg",
        floatLabel: "Hidden fees",
        floatValue: "$0 always",
        visible: true,
      },
      {
        id: "tab-roles",
        icon: "layers",
        title: "3-Role Unified App",
        description: "Customers book, Staff inspect and Admin manages—everything syncs live in one shared YP workspace.",
        image: "/images/ford-f150.jpg",
        floatLabel: "One shared workspace",
        floatValue: "Customer · Staff · Admin",
        visible: true,
      },
    ],
  },
  bento: {
    label: "CONNECTED RENTALS",
    heading: "Precision Operations That Set YP Auto Rental Apart",
    description:
      "A studio-clean Miami fleet, live telemetry and a three-role app working together so every rental is fast, transparent and trackable.",
    cards: [
      {
        id: "bento-fleet",
        title: "Fleet showcase — ready when you land",
        body: "Seven studio-maintained vehicles, from the 46-MPG Toyota Camry Hybrid to the BMW X5 and Mercedes-Benz E-Class. Every car is photographed, inspected and priced upfront so you know exactly what you're driving.",
        image: "/images/toyota-camry.jpg",
        ctaLabel: "Explore Fleet",
        ctaHref: "#fleet",
        visible: true,
      },
      {
        id: "bento-telemetry",
        title: "Automated inspections & live fleet telemetry",
        body: "Staff complete a digital walkaround at every handover while GPS telemetry keeps our operations desk connected to each vehicle across Miami-Dade.",
        image: "/images/hyundai-kona.jpg",
        ctaLabel: "See Live GPS",
        ctaHref: "/admin/gps",
        visible: true,
        statAValue: "98%",
        statALabel: "On-time MIA handovers",
        statBValue: "< 4 min",
        statBLabel: "Average curbside wait",
        floatTitle: "Unit FL-YP8831 · Jeep Grand Cherokee",
        floatBody: "Live GPS · 34 mph northbound on Collins Ave",
      },
      {
        id: "bento-fees",
        title: "Everything included, zero hidden fees",
        body: "Unlimited Florida mileage, taxes calculated upfront and clear optional add-ons.",
        image: "/images/nissan-altima.jpg",
        ctaLabel: "View Pricing",
        ctaHref: "#pricing",
        visible: true,
        bullets: [
          "Unlimited Florida mileage and upfront taxes on every weekly rate — the checkout total is the final total.",
          "Digital contracts signed on your phone with 24-hour free cancellation and live booking updates.",
          "Optional protection, child seats and Wi-Fi add-ons shown clearly before you confirm—never added later.",
        ],
      },
    ],
  },
  pillars: {
    label: "WHY YP AUTO RENTAL",
    heading: "Three Promises Behind Every Miami Rental",
    description:
      "We removed the counter, the paperwork and the surprise fees—so your time in Miami starts the moment you land.",
    items: [
      {
        id: "pillar-checkin",
        icon: "key",
        title: "60-Second Digital Check-In",
        body: "Scan your license, e-sign the rental agreement and unlock your car from the YP app. Skip the counter at MIA and Brickell.",
        visible: true,
      },
      {
        id: "pillar-gps",
        icon: "radar",
        title: "Live GPS & Fleet Telemetry",
        body: "Every vehicle streams location, speed, fuel and mileage to our Miami operations desk, so roadside support and extensions are always one tap away.",
        visible: true,
      },
      {
        id: "pillar-fees",
        icon: "wallet",
        title: "Zero Hidden Fees",
        body: "Unlimited Florida mileage, taxes calculated upfront and clear optional add-ons. What you see at checkout is exactly what you pay.",
        visible: true,
      },
    ],
  },
  roles: {
    label: "3-ROLE UNIFIED PLATFORM",
    heading: "One App. Three Roles. Complete Control.",
    description:
      "Customers, Staff and Admins share one live workspace—so bookings, handovers and fleet data stay in sync across Miami.",
    items: [
      { id: "role-1", title: "Customer App", body: "Search, book, pay and manage rentals", visible: true },
      { id: "role-2", title: "Staff Portal", body: "QR handovers, inspections and tasks", visible: true },
      { id: "role-3", title: "Admin Dashboard", body: "Revenue, fleet and contracts live", visible: true },
      { id: "role-4", title: "60-Second Check-In", body: "Digital contract and license verification", visible: true },
      { id: "role-5", title: "Live GPS Telemetry", body: "Real-time location, speed and mileage", visible: true },
      { id: "role-6", title: "Zero Hidden Fees", body: "Unlimited miles and upfront taxes", visible: true },
    ],
  },
  locations: {
    label: "PICKUP LOCATIONS",
    heading: "Where should we meet you?",
    description:
      "Select a pickup point to fill in your search, then choose your dates.",
    note: "Confirm the exact meeting point with the rental team before pickup.",
    items: [
      { id: "loc-mia", label: "Miami Intl Airport (MIA)", icon: "plane", visible: true },
      { id: "loc-port", label: "PortMiami Cruise Terminal", icon: "ship", visible: true },
      { id: "loc-brickell", label: "Brickell Financial District", icon: "building", visible: true },
      { id: "loc-southbeach", label: "South Beach", icon: "waves", visible: true },
      { id: "loc-gables", label: "Coral Gables", icon: "landmark", visible: true },
      { id: "loc-wynwood", label: "Wynwood", icon: "pin", visible: true },
      { id: "loc-keybiscayne", label: "Key Biscayne", icon: "waves", visible: true },
      { id: "loc-havana", label: "Little Havana", icon: "pin", visible: true },
    ],
  },
  pricing: {
    label: "RENTAL PLANS & VIP PASS",
    heading: "Transparent Rates & VIP Airport Pickup",
    description:
      "Daily and weekly plans with unlimited Florida mileage, taxes shown upfront and an optional VIP meet-and-greet pass at MIA.",
    plans: [
      {
        id: "plan-weekly-commuter",
        cycle: "weekly",
        name: "Weekly Commuter",
        subtitle: "Best value for 7+ day stays across South Florida.",
        price: "$ 309 USD",
        unit: "per week",
        features: [
          "Unlimited Florida mileage",
          "60-second digital check-in & contract",
          "Basic liability protection included",
          "Free MIA airport curbside pickup",
          "24/7 roadside assistance",
        ],
        ctaLabel: "Book Weekly",
        featured: false,
        badge: "",
        visible: true,
      },
      {
        id: "plan-weekly-vip",
        cycle: "weekly",
        name: "VIP Airport Pickup Pass",
        subtitle: "Meet-and-greet at MIA plus an executive SUV or luxury sedan.",
        price: "$ 449 USD",
        unit: "per week",
        features: [
          "All Weekly Commuter features",
          "Meet & greet inside MIA arrivals",
          "Jeep Grand Cherokee, BMW X5 or E-Class",
          "Live GPS & dedicated trip concierge",
          "Free 24-hour cancellation",
        ],
        ctaLabel: "Reserve VIP Pass",
        featured: true,
        badge: "Most Popular",
        visible: true,
      },
      {
        id: "plan-daily-rental",
        cycle: "daily",
        name: "Daily Rental",
        subtitle: "Sedans and compact SUVs for quick Miami trips.",
        price: "$ 59 USD",
        unit: "per day",
        features: [
          "Unlimited Florida mileage",
          "60-second digital check-in & contract",
          "Basic liability protection included",
          "MIA airport curbside pickup available",
          "24/7 roadside assistance",
        ],
        ctaLabel: "Book Daily",
        featured: false,
        badge: "",
        visible: true,
      },
      {
        id: "plan-daily-vip",
        cycle: "daily",
        name: "VIP Airport Pickup Pass",
        subtitle: "Skip the rideshare line with a meet-and-greet at MIA.",
        price: "$ 89 USD",
        unit: "per day",
        features: [
          "All Daily Rental features",
          "Meet & greet inside MIA arrivals",
          "Executive SUV or luxury sedan upgrade",
          "Live GPS & dedicated trip concierge",
          "Free 24-hour cancellation",
        ],
        ctaLabel: "Reserve VIP Pass",
        featured: true,
        badge: "Airport VIP",
        visible: true,
      },
    ],
  },
  testimonials: {
    label: "MIAMI DRIVERS LOVE YP",
    heading: "4.9/5 from 2,400+ Rentals",
    items: [
      {
        id: "rev-elena",
        quote:
          "Curbside pickup at MIA took under four minutes. The Jeep Grand Cherokee was spotless and priced honestly—no surprise fees at drop-off.",
        name: "Elena Morales",
        role: "Architect · Brickell, Miami",
        initials: "EM",
        avatar: "blue",
        visible: true,
      },
      {
        id: "rev-devon",
        quote:
          "I signed the contract digitally on my phone, scanned the QR code and drove straight to South Beach. Best rental experience I've had in Miami.",
        name: "Devon Brooks",
        role: "Producer · Coral Gables",
        initials: "DB",
        avatar: "amber",
        visible: true,
      },
      {
        id: "rev-priya",
        quote:
          "Zero hidden fees on the final invoice and extending my weekly rental inside the app took ten seconds. The YP fleet is immaculate.",
        name: "Priya Nair",
        role: "Product Lead · Wynwood",
        initials: "PN",
        avatar: "sky",
        visible: true,
      },
    ],
  },
  faq: {
    label: "FAQ",
    heading: "Rental questions",
    description:
      "A few details to help you plan your trip.",
    items: [
      {
        id: "faq-1",
        question: "What do I need to pick up my vehicle?",
        answer:
          "Bring your valid driver's license, payment card and booking confirmation. Check the rental agreement for any additional requirements.",
        visible: true,
      },
      {
        id: "faq-2",
        question: "How do I arrange airport pickup?",
        answer:
          "Select Airport Pickup in the search form, choose your dates and confirm the pickup location before booking.",
        visible: true,
      },
      {
        id: "faq-3",
        question: "What does the rental price include?",
        answer:
          "The quote lists your base rate, selected extras and taxes. Check the vehicle terms for mileage limits and any refundable deposit.",
        visible: true,
      },
      {
        id: "faq-4",
        question: "How can I change a reservation?",
        answer:
          "Contact the Miami team with your booking number and new dates. Availability and cancellation terms depend on your reservation.",
        visible: true,
      },
    ],
  },
  cta: {
    label: "YP AUTO RENTAL APP",
    heading: "Your next Miami ride is one tap away",
    body: "Book, unlock, extend and track your rental from your phone. Download the native iOS and Android app, or open the web app right now.",
    webCtaLabel: "Open Web App",
    webCtaHref: "/customer?autostart=1",
    qrImage: "/yp/app-qr.svg",
    qrTitle: "Scan to download",
    qrBody: "Point your camera at the code to get the YP Auto Rental app.",
  },
  footer: {
    appStoreUrl: "https://www.apple.com/app-store/",
    playStoreUrl: "https://play.google.com/store/apps?hl=en_US",
    description:
      "Studio-maintained car rentals in Miami, FL. Skip the counter with 60-second digital check-in, live GPS support and transparent weekly pricing.",
    columns: [
      {
        id: "col-platform",
        title: "Rent a car",
        links: [
          { id: "fl-search", label: "Search dates", href: "#quick-search", visible: true },
          { id: "fl-fleet", label: "Browse fleet", href: "/fleet/", visible: true },
          { id: "fl-faq", label: "Rental FAQ", href: "#faq", visible: true },
        ],
      },
      {
        id: "col-company",
        title: "Company",
        links: [
          { id: "fl-about", label: "About YP Auto Rental", href: "/about", visible: true },
          { id: "fl-locations", label: "Miami Locations", href: "/locations", visible: true },
          { id: "fl-contact", label: "Contact Us", href: "/contact", visible: true },
        ],
      },
      {
        id: "col-teams",
        title: "Portals",
        links: [
          { id: "fl-customer", label: "My bookings", href: "/customer/", visible: true },
          { id: "fl-staff", label: "Staff Portal", href: "/staff?autostart=1", visible: true },
          { id: "fl-admin", label: "Admin Dashboard", href: "/admin", visible: true },
          { id: "fl-cms", label: "Website CMS", href: "/cms", visible: true },
        ],
      },
    ],
    legalText: "© 2026 YP Auto Rental LLC · Miami, Florida · All rights reserved.",
  },
};

/* -------------------------------------------------------------------------- */
/*  Store                                                                     */
/* -------------------------------------------------------------------------- */

export type ObjectSection =
  | "brand"
  | "navbar"
  | "hero"
  | "quickSearch"
  | "brands"
  | "metrics"
  | "fleet"
  | "services"
  | "howItWorks"
  | "tabs"
  | "bento"
  | "pillars"
  | "roles"
  | "locations"
  | "pricing"
  | "testimonials"
  | "faq"
  | "cta"
  | "footer";

export type ListSection =
  | "navbar"
  | "brands"
  | "metrics"
  | "fleet"
  | "services"
  | "howItWorks"
  | "tabs"
  | "bento"
  | "pillars"
  | "roles"
  | "locations"
  | "pricing"
  | "testimonials"
  | "faq";

export const LIST_KEY: Record<ListSection, string> = {
  navbar: "links",
  brands: "items",
  metrics: "counters",
  fleet: "vehicles",
  services: "items",
  howItWorks: "cards",
  tabs: "items",
  bento: "cards",
  pillars: "items",
  roles: "items",
  locations: "items",
  pricing: "plans",
  testimonials: "items",
  faq: "items",
};

export const DAY_IN_MS = DAY_MS;
