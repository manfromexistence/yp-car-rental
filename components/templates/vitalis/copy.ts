import { DEFAULT_CMS_DATA as cms } from "@/lib/cms-defaults";

/**
 * Text-only brand layer for the Vitalis layout.
 * The template copy is preserved verbatim; the YP copy comes from the shared CMS defaults
 * so the homepage always matches the real YP Auto Rental project details.
 */
export interface TemplateCopy {
  brandName: string;
  shortBrand: string;
  homeLabel: string;
  cta: string;
  navLinks: { label: string; href: string }[];
  navCtaHref: string;
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroPrimaryHref: string;
  heroSecondaryCta: string;
  heroLeftTitle: string;
  heroLeftDescription: string;
  heroLeftStat: string;
  heroLeftStatLabel: string;
  heroRightTitle: string;
  heroRightQuote: string;
  heroRightAuthor: string;
  brandsHeading: string;
  numbersLabel: string;
  numbersHeading: string;
  numbersDescription: string;
  numbersCounters: { value: string; label: string }[];
  featureOneLabel: string;
  featureOneHeading: string;
  featureOneDescription: string;
  featureOneCards: { kicker: string; title: string; body: string }[];
  tabsLabel: string;
  tabsHeading: string;
  tabsDescription: string;
  tabsItems: { title: string; body: string }[];
  featuresLabel: string;
  featuresHeading: string;
  featuresDescription: string;
  featuresCards: {
    title: string;
    body: string;
    cta: string;
    ctaHref: string;
    counters?: { value: string; label: string }[];
    bullets?: string[];
  }[];
  pillarsLabel: string;
  pillarsHeading: string;
  pillarsDescription: string;
  pillarsItems: { title: string; body: string }[];
  rolesLabel: string;
  rolesHeading: string;
  rolesDescription: string;
  rolesItems: { title: string; body: string }[];
  integrationLabel: string;
  integrationHeading: string;
  integrationDescription: string;
  pricingLabel: string;
  pricingHeading: string;
  pricingDescription: string;
  pricingCycles: [string, string];
  pricingPlans: {
    name: string;
    subtitle: string;
    price: string;
    unit: string;
    cta: string;
    ctaHref: string;
    features: string[];
  }[];
  testimonialsHeading: string;
  testimonials: { quote: string; author: string }[];
  ctaHeading: string;
  ctaDescription: string;
  ctaSubmit: string;
  ctaFootnote: string;
  footerDescription: string;
  footerColumns: { title: string; links: { label: string; href: string }[] }[];
  footerLegal: string;
  storeHrefs: { appStore: string; playStore: string };
}

const ARROW_TARGET = "/customer?autostart=1";
const storeHrefs = {
  appStore: cms.footer.appStoreUrl,
  playStore: cms.footer.playStoreUrl,
};

const VITALIS_COPY: TemplateCopy = {
  brandName: "Vitalis",
  shortBrand: "Vitalis",
  homeLabel: "Vitalis home",
  cta: "Get Vitalis App",
  navLinks: [
    { label: "Biometrics", href: "#features" },
    { label: "Longevity", href: "#key-benefits" },
    { label: "Plans", href: "#pricing" },
  ],
  navCtaHref: "#pricing",
  heroBadge: "Your Smart Health & Longevity Companion",
  heroTitle: "The Ultimate Health & Longevity Companion",
  heroDescription:
    "Empowering you to master your biomarkers, optimize sleep architecture, and extend your health span with clinically backed insights.",
  heroPrimaryCta: "Get Vitalis App",
  heroPrimaryHref: "#pricing",
  heroSecondaryCta: "Explore Biomarkers",
  heroLeftTitle: "Biological Age Tracking",
  heroLeftDescription:
    "Monitor cellular vitality, autonomic recovery, and cardiovascular longevity in real time.",
  heroLeftStat: "450K+",
  heroLeftStatLabel: "Active Members",
  heroRightTitle: "Clinically transformative",
  heroRightQuote:
    "Vitalis completely changed how I track recovery, HRV, and sleep architecture every single day.",
  heroRightAuthor: "Dr. Elena Vance, MD",
  brandsHeading:
    "Validated by leading longevity clinics, cardiologists, and performance researchers",
  numbersLabel: "CLINICAL IMPACT",
  numbersHeading: "How Vitalis Has Helped Thousands Extend Health Span",
  numbersDescription:
    "Join a global community optimizing cellular longevity, cardiovascular resilience, and metabolic vitality with continuous biomarker telemetry.",
  numbersCounters: [
    { value: "94%", label: "Report improved sleep & recovery" },
    { value: "3.8 Yrs", label: "Average biological age reduction" },
  ],
  featureOneLabel: "VITALIS PLATFORM",
  featureOneHeading: "Master Your Health Span Architecture",
  featureOneDescription:
    "Comprehensive cellular, metabolic, and autonomic telemetry synthesized into simple daily longevity protocols.",
  featureOneCards: [
    {
      kicker: "CONTINUOUS BIOMARKERS",
      title: "Circadian & HRV Dynamics",
      body: "Monitor autonomic nervous system balance and recovery trajectories with continuous resting heart rate and HRV telemetry.",
    },
    {
      kicker: "CELLULAR VITALITY",
      title: "Biological Age Diagnostics",
      body: "Predictive epigenetic modeling estimates physiological organ age based on combined lifestyle and wearable telemetry.",
    },
  ],
  tabsLabel: "LONGEVITY SUITE",
  tabsHeading: "Designed to Empower Your Lifespan",
  tabsDescription:
    "Unifying wearable biometrics, circadian sleep analysis, and metabolic nutrition into actionable daily guidance.",
  tabsItems: [
    {
      title: "Circadian Alignment",
      body: "Vitalis maps your optimal sleep and light exposure windows to optimize melatonin and cortisol rhythms.",
    },
    {
      title: "Nutritional Biomarkers",
      body: "Track glycemic response and micronutrient density to eliminate inflammation and energy crashes.",
    },
    {
      title: "VO2 Max & Cardio Longevity",
      body: "Zone 2 conditioning models forecast cardiovascular health span and aerobic capacity over decades.",
    },
    {
      title: "Physician & Family Sync",
      body: "Securely share encrypted clinical reports and biomarker trends with your personal physician or longevity clinic.",
    },
  ],
  featuresLabel: "PHYSIOLOGICAL TELEMETRY",
  featuresHeading: "Precision Diagnostics That Set Vitalis Apart",
  featuresDescription:
    "Synthesizing multiple continuous data streams from top wearables into real-time autonomic recovery profiles.",
  featuresCards: [
    {
      title: "Live multi-device physiological synchronization",
      body: "Vitalis streams real-time biometric telemetry directly from Apple Health, Oura, Whoop, and continuous glucose monitors—giving you an instant composite longevity dashboard.",
      cta: "Explore Platform",
      ctaHref: "#features",
    },
    {
      title: "Automated recovery and metabolic categorization",
      body: "Deep neural networks analyze strain-to-recovery ratios, sleep staging, and glucose variability over rolling 90-day windows.",
      cta: "Explore Platform",
      ctaHref: "#features",
      counters: [
        { value: "99.8%", label: "Data stream fidelity" },
        { value: "4.2x", label: "Faster recovery insight" },
      ],
    },
    {
      title: "Comprehensive biomarker trends and risk forecasting",
      body: "",
      cta: "Explore Platform",
      ctaHref: "#features",
      bullets: [
        "Receive personalized circadian and nutritional protocols tailored to daily HRV dynamics and sleep architecture.",
        "All clinical and genetic data is encrypted on-device with zero advertising telemetry or third-party sharing.",
        "Seamlessly synchronize health span metrics across your longevity physician and family circle.",
      ],
    },
  ],
  pillarsLabel: "HOLISTIC LONGEVITY",
  pillarsHeading: "Core Pillars of Health Span Optimization",
  pillarsDescription:
    "Empowering you with clinically validated telemetry to prevent chronic decline and sustain peak vitality.",
  pillarsItems: [
    {
      title: "Sleep Architecture & Recovery",
      body: "Deep REM and Slow-Wave sleep analysis optimize cellular autophagy, cognitive recovery, and nightly nervous system reset.",
    },
    {
      title: "Autonomic Nervous Resilience",
      body: "Track real-time HRV baseline shifts to detect overtraining, latent systemic inflammation, and elevated cortisol before symptoms arise.",
    },
    {
      title: "Personalized Biomarker Protocols",
      body: "Actionable behavioral, nutritional, and supplement timing recommendations tuned to your individual circadian phenotype.",
    },
  ],
  rolesLabel: "LONGEVITY INTELLIGENCE",
  rolesHeading: "Continuous Tools for Health Span",
  rolesDescription:
    "Empowering you to understand and optimize every biological signal with clinical accuracy.",
  rolesItems: [
    { title: "Circadian Tracking", body: "Align sleep and wake cycles to natural sunlight rhythms" },
    { title: "Real-Time HRV", body: "Instant alerts when strain exceeds recovery thresholds" },
    { title: "Biological Age", body: "Epigenetic and cardiovascular longevity score updates" },
    { title: "Deep Rest Architecture", body: "Optimize sleep efficiency, slow-wave staging, and respiration" },
    { title: "Cardio Capacity", body: "Zone 2 and VO2 max trend analysis over time" },
    { title: "Stress Resilience", body: "Real-time breathwork and parasympathetic reset protocols" },
  ],
  integrationLabel: "WEARABLES & LAB ECOSYSTEM",
  integrationHeading: "Seamless Connections with Leading Biosensors",
  integrationDescription:
    "Sync automatically with Apple Health, Oura Ring, Whoop 4.0, Dexcom CGM, Withings, and major lab diagnostics.",
  pricingLabel: "MEMBERSHIP TIERS",
  pricingHeading: "Invest in Your Health Span",
  pricingDescription:
    "Flexible plans designed for individuals, longevity enthusiasts, and performance athletes.",
  pricingCycles: ["Monthly", "Yearly"],
  pricingPlans: [
    {
      name: "Essential Health",
      subtitle: "Continuous biomarker & recovery tracking.",
      price: "$ 19 USD",
      unit: "per  month",
      cta: "Get Vitalis App",
      ctaHref: "#pricing",
      features: [
        "Real-time HRV & resting heart rate",
        "Circadian sleep stage architecture",
        "Apple HealthKit & wearable device sync",
        "Weekly recovery trend analysis",
        "Automated sleep disturbance alerts",
      ],
    },
    {
      name: "Longevity Pro",
      subtitle: "Deep diagnostics & biological age prediction.",
      price: "$ 39 USD",
      unit: "per  month",
      cta: "Get Vitalis App",
      ctaHref: "#pricing",
      features: [
        "All Essential Health features",
        "Biological & Cardiovascular Age",
        "Continuous Glucose Monitor (CGM) analytics",
        "Personalized daily lifestyle protocols",
        "Physician-ready encrypted PDF export",
      ],
    },
    {
      name: "Essential Health",
      subtitle: "Continuous biomarker & recovery tracking.",
      price: "$ 14 USD",
      unit: "per  month",
      cta: "Get Vitalis App",
      ctaHref: "#pricing",
      features: [
        "Real-time HRV & resting heart rate",
        "Circadian sleep stage architecture",
        "Apple HealthKit & wearable device sync",
        "Weekly recovery trend analysis",
        "Automated sleep disturbance alerts",
      ],
    },
    {
      name: "Longevity Pro",
      subtitle: "Deep diagnostics & biological age prediction.",
      price: "$ 29 USD",
      unit: "per  month",
      cta: "Get Vitalis App",
      ctaHref: "#pricing",
      features: [
        "All Essential Health features",
        "Biological & Cardiovascular Age",
        "Continuous Glucose Monitor (CGM) analytics",
        "Personalized daily lifestyle protocols",
        "Physician-ready encrypted PDF export",
      ],
    },
  ],
  testimonialsHeading: "4.9/5 from Clinically Validated Members",
  testimonials: [
    {
      quote:
        "“Vitalis has completely transformed how I track recovery and sleep architecture. The autonomic balance insights are a game-changer for my training!”",
      author: "Breanna Butler",
    },
    {
      quote:
        "“Tracking my biological age and daily HRV trends with Vitalis gives me real clarity on what habits actually extend my vitality.”",
      author: "Dr. Jeff Ross, MD",
    },
    {
      quote:
        "“With Vitalis, keeping tabs on my continuous glucose response and sleep stages has never been easier. Truly essential for longevity.”",
      author: "Lara Devgan",
    },
  ],
  ctaHeading: "Receive weekly clinical longevity insights & protocols",
  ctaDescription:
    "Join 150,000+ clinicians and longevity researchers advancing preventative health.",
  ctaSubmit: "Subscribe",
  ctaFootnote: "We respect your medical privacy. Encrypted and zero-spam guaranteed.",
  footerDescription:
    "Empowering you to master your biomarkers, optimize sleep architecture, and extend your health span.",
  footerColumns: [
    {
      title: "Platform",
      links: [
        { label: "Biomarkers", href: "#features" },
        { label: "Longevity", href: "#key-benefits" },
        { label: "Plans", href: "#pricing" },
      ],
    },
    {
      title: "Science",
      links: [
        { label: "Clinical Studies", href: "#" },
        { label: "Whitepapers", href: "#" },
        { label: "Physician Portal", href: "#" },
      ],
    },
    {
      title: "Legal & Trust",
      links: [
        { label: "HIPAA Compliance", href: "#" },
        { label: "Privacy Policy", href: "#" },
        { label: "Terms of Service", href: "#" },
      ],
    },
  ],
  footerLegal: "© Copyright 2026, All Rights Reserved by Vitalis Health Inc.",
  storeHrefs,
};

const YP_COPY: TemplateCopy = {
  brandName: "YP Auto Rental",
  shortBrand: "YP",
  homeLabel: "YP Auto Rental home",
  cta: "Open App",
  navLinks: [
    { label: "Fleet", href: "/fleet/" },
    { label: "Locations", href: "/locations/" },
    { label: "Contact", href: "/contact/" },
  ],
  navCtaHref: ARROW_TARGET,
  heroBadge: cms.hero.badge,
  heroTitle: cms.hero.headline,
  heroDescription: cms.hero.subheadline,
  heroPrimaryCta: cms.hero.primaryCta,
  heroPrimaryHref: cms.hero.primaryCtaHref,
  heroSecondaryCta: cms.hero.secondaryCta,
  heroLeftTitle: cms.hero.leftCardTitle,
  heroLeftDescription: cms.hero.leftCardBody,
  heroLeftStat: cms.hero.leftStatValue,
  heroLeftStatLabel: cms.hero.leftStatLabel,
  heroRightTitle: cms.hero.rightCardTitle,
  heroRightQuote: cms.hero.rightCardQuote,
  heroRightAuthor: cms.hero.rightCardAuthor,
  brandsHeading: cms.brands.heading,
  numbersLabel: cms.metrics.label,
  numbersHeading: cms.metrics.heading,
  numbersDescription: cms.metrics.description,
  numbersCounters: cms.metrics.counters.map(({ value, label }) => ({ value, label })),
  featureOneLabel: cms.howItWorks.label,
  featureOneHeading: cms.howItWorks.heading,
  featureOneDescription: cms.howItWorks.description,
  featureOneCards: cms.howItWorks.cards.map(({ kicker, title, body }) => ({
    kicker,
    title,
    body,
  })),
  tabsLabel: cms.tabs.label,
  tabsHeading: cms.tabs.heading,
  tabsDescription: cms.tabs.description,
  tabsItems: cms.tabs.items.map(({ title, description }) => ({
    title,
    body: description,
  })),
  featuresLabel: cms.bento.label,
  featuresHeading: cms.bento.heading,
  featuresDescription: cms.bento.description,
  featuresCards: cms.bento.cards.map((card) => ({
    title: card.title,
    body: card.body,
    cta: card.ctaLabel,
    ctaHref: card.ctaHref,
    counters: card.statAValue
      ? [
          { value: card.statAValue, label: card.statALabel || "" },
          { value: card.statBValue || "", label: card.statBLabel || "" },
        ]
      : undefined,
    bullets: card.bullets,
  })),
  pillarsLabel: cms.pillars.label,
  pillarsHeading: cms.pillars.heading,
  pillarsDescription: cms.pillars.description,
  pillarsItems: cms.pillars.items.map(({ title, body }) => ({ title, body })),
  rolesLabel: cms.roles.label,
  rolesHeading: cms.roles.heading,
  rolesDescription: cms.roles.description,
  rolesItems: cms.roles.items.map(({ title, body }) => ({ title, body })),
  integrationLabel: cms.locations.label,
  integrationHeading: "Miami Pickup Locations",
  integrationDescription:
    "Meet your YP Auto Rental vehicle at Miami International Airport, PortMiami, Brickell, South Beach, or eight other South Florida pickup points.",
  pricingLabel: cms.pricing.label,
  pricingHeading: cms.pricing.heading,
  pricingDescription: cms.pricing.description,
  pricingCycles: ["Daily", "Weekly"],
  pricingPlans: [...cms.pricing.plans]
    .sort((a, b) => (a.cycle === b.cycle ? 0 : a.cycle === "daily" ? -1 : 1))
    .map((plan) => ({
    name: plan.name,
    subtitle: plan.subtitle,
    price: plan.price,
    unit: plan.unit,
    cta: plan.ctaLabel,
    ctaHref: ARROW_TARGET,
    features: plan.features,
  })),
  testimonialsHeading: cms.testimonials.heading,
  testimonials: cms.testimonials.items.map((item) => ({
    quote: `“${item.quote}”`,
    author: `${item.name} · ${item.role}`,
  })),
  ctaHeading: cms.cta.heading,
  ctaDescription: cms.cta.body,
  ctaSubmit: "Get Updates",
  ctaFootnote: "Miami rental offers and trip updates only. No spam — unsubscribe anytime.",
  footerDescription: cms.footer.description,
  footerColumns: cms.footer.columns.map((column) => ({
    title: column.title,
    links: column.links.map(({ label, href }) => ({ label, href })),
  })),
  footerLegal: cms.footer.legalText,
  storeHrefs,
};

export function getTemplateCopy(branded: boolean): TemplateCopy {
  return branded ? YP_COPY : VITALIS_COPY;
}
