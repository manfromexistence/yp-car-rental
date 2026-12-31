"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, BatteryFull, CheckCircle2, Signal, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { SEED_ADD_ONS, SEED_VEHICLES } from "@/lib/mock-data";
import { useAppStore } from "@/store/useAppStore";
import type { Booking } from "@/lib/types";
import {
  YP_EASE,
  YP_PILL_SPRING,
  YP_SCREEN_ORDER,
  YP_SCREEN_VARIANTS,
  YP_SPRING,
} from "./motion";
import {
  OnboardingScreen,
  ProfileSetupScreen,
  RoleSelectScreen,
  SignInScreen,
  SignUpScreen,
  SplashScreen,
  VerifyEmailScreen,
} from "./AuthOnboardingScreens";
import {
  BookingDetailsScreen,
  ConfirmationScreen,
  CustomerBookingsScreen,
  CustomerChatScreen,
  CustomerHomeScreen,
  CustomerProfileScreen,
  PaymentScreen,
  VehicleDetailsScreen,
  VehicleListScreen,
} from "./CustomerScreens";
import { StaffHomeScreen, StaffInspectionScreen } from "./StaffScreens";
import { AdminHomeScreen, AdminMenuScreen } from "./AdminScreens";
import { YpLogoFull } from "./Logo";
import type {
  BookingDraft,
  InspectionState,
  MobileUserProfile,
  ScreenId,
  SearchState,
  UserRole,
} from "./types";

const SCREEN_GROUPS: Array<{
  title: string;
  items: Array<{ id: ScreenId; label: string; badge?: string }>;
}> = [
  {
    title: "Onboarding & Auth",
    items: [
      { id: "splash", label: "Splash", badge: "1" },
      { id: "onboarding", label: "Onboarding", badge: "2" },
      { id: "role-select", label: "Role Select", badge: "3" },
      { id: "sign-up", label: "Sign Up", badge: "4" },
      { id: "sign-in", label: "Sign In" },
      { id: "verify-email", label: "Verify Email", badge: "5" },
      { id: "profile-setup", label: "Profile Setup", badge: "6" },
    ],
  },
  {
    title: "Customer Flow",
    items: [
      { id: "customer-home", label: "Home", badge: "7" },
      { id: "vehicle-list", label: "Vehicle List", badge: "8" },
      { id: "vehicle-details", label: "Vehicle Details", badge: "9" },
      { id: "booking-details", label: "Booking Details", badge: "10" },
      { id: "payment", label: "Payment", badge: "11" },
      { id: "confirmation", label: "Confirmation", badge: "12" },
      { id: "customer-bookings", label: "My Bookings" },
      { id: "customer-chat", label: "Live Chat" },
      { id: "customer-profile", label: "Profile" },
    ],
  },
  {
    title: "Staff Operations",
    items: [
      { id: "staff-home", label: "Staff Dashboard" },
      { id: "staff-inspection", label: "Vehicle Inspection" },
    ],
  },
  {
    title: "Admin Management",
    items: [
      { id: "admin-home", label: "Admin Dashboard" },
      { id: "admin-menu", label: "Admin Menu" },
    ],
  },
];

function PhoneStatusBar({ dark }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "hidden h-9 shrink-0 items-center justify-between px-6 pt-1 text-[12px] font-bold select-none md:flex",
        dark ? "bg-transparent text-white" : "bg-white text-[#0A1633]"
      )}
    >
      <span className="tabular-nums">9:41</span>
      <div
        className={cn(
          "h-5 w-24 rounded-full",
          dark ? "bg-black/75" : "bg-[#0D1321]"
        )}
      />
      <div className="flex items-center gap-1">
        <Signal className="size-3.5" />
        <Wifi className="size-3.5" />
        <BatteryFull className="size-4" />
      </div>
    </div>
  );
}

export function UnifiedMobileApp({
  initialScreen = "customer-home",
}: {
  initialScreen?: ScreenId;
}) {
  const { vehicles, bookings, settings, addBooking } = useAppStore();
  const [screen, setScreenRaw] = React.useState<ScreenId>(initialScreen);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [role, setRole] = React.useState<UserRole>("customer");
  const [favoriteIds, setFavoriteIds] = React.useState<string[]>(["veh-altima-25"]);
  const [toast, setToast] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const setScreen = React.useCallback(
    (next: ScreenId) => {
      setScreenRaw((current) => {
        if (current === next) return current;
        const currIdx = YP_SCREEN_ORDER.indexOf(current);
        const nextIdx = YP_SCREEN_ORDER.indexOf(next);
        setDirection(nextIdx >= currIdx ? 1 : -1);
        return next;
      });
    },
    []
  );

  const [profile, setProfile] = React.useState<MobileUserProfile>({
    fullName: "Tahajjud Rahman",
    email: "tahajjud@email.com",
    phone: "(305) 555-0142",
    dob: "04 / 18 / 1995",
  });

  const [search, setSearch] = React.useState<SearchState>({
    mode: "rent",
    pickupLocation: "Miami, FL",
    returnLocation: "Miami, FL",
    pickupDate: "2027-01-10",
    returnDate: "2027-01-17",
    days: 7,
  });

  const [draft, setDraft] = React.useState<BookingDraft>({
    vehicleId: vehicles[0]?.id ?? SEED_VEHICLES[0].id,
    addOnIds: [],
    paymentMethod: "card",
    agreedToTerms: true,
    lastBookingId: "YP-4278",
  });

  const [inspection, setInspection] = React.useState<InspectionState>({
    step: 1,
    bookingId: "YP-4278",
    mileage: "42,560 mi",
    fuelLevel: 80,
    condition: "Good",
    notes: "",
    photosCount: 2,
  });

  const [extraBookingsCount, setExtraBookingsCount] = React.useState(0);
  const [extraRevenue, setExtraRevenue] = React.useState(0);

  const notify = React.useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setToast(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toast]);

  const selectedVehicle =
    vehicles.find((v) => v.id === draft.vehicleId) ?? vehicles[0] ?? SEED_VEHICLES[0];

  const baseAmount =
    search.days === 7
      ? selectedVehicle.weeklyPrice
      : Number(
          (
            Math.floor(search.days / 7) * selectedVehicle.weeklyPrice +
            (search.days % 7) * selectedVehicle.pricePerDay
          ).toFixed(2)
        );
  const addOnsAmount = SEED_ADD_ONS.filter((a) => draft.addOnIds.includes(a.id)).reduce(
    (sum, a) => sum + a.pricePerWeek,
    0
  );
  const taxAmount = Number(
    ((baseAmount + addOnsAmount) * (settings.taxRatePercent / 100)).toFixed(2)
  );
  const totalAmount = Number((baseAmount + addOnsAmount + taxAmount).toFixed(2));

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRoleContinue = (targetRole: UserRole) => {
    setRole(targetRole);
    if (targetRole === "customer") setScreen("sign-up");
    if (targetRole === "staff") setScreen("staff-home");
    if (targetRole === "admin") setScreen("admin-home");
  };

  const handleSwitchRole = (targetRole: UserRole) => {
    setRole(targetRole);
    if (targetRole === "customer") setScreen("customer-home");
    if (targetRole === "staff") setScreen("staff-home");
    if (targetRole === "admin") setScreen("admin-home");
  };

  const handlePayNow = () => {
    const newId =
      extraBookingsCount === 0
        ? "YP-4278"
        : `YP-${4278 + extraBookingsCount}`;

    if (extraBookingsCount > 0 || !bookings.some((b) => b.id === "YP-4278")) {
      const booking: Booking = {
        id: newId,
        customerId: "cust-1",
        customerName: profile.fullName || "Tahajjud Rahman",
        customerEmail: profile.email || "tahajjud@email.com",
        vehicleId: selectedVehicle.id,
        vehicleName: selectedVehicle.name,
        pickupLocation: search.pickupLocation,
        returnLocation: search.returnLocation,
        pickupDate: search.pickupDate,
        returnDate: search.returnDate,
        pickupTime: "10:00 AM",
        returnTime: "10:00 AM",
        days: search.days,
        baseAmount,
        addOnIds: draft.addOnIds,
        addOnsAmount,
        discount: 0,
        taxAmount,
        totalAmount,
        paymentMethod: draft.paymentMethod === "card" ? "card" : "card",
        status: "Confirmed",
        contractSigned: true,
        assignedStaff: "Carlos Vega",
        createdAt: new Date().toISOString(),
        payments: [
          {
            id: `p-${Date.now()}`,
            amount: totalAmount,
            kind: "payment",
            status: "verified",
            createdAt: new Date().toISOString(),
          },
        ],
      };
      addBooking(booking);
    }

    setDraft((prev) => ({ ...prev, lastBookingId: newId }));
    setExtraBookingsCount((c) => c + 1);
    setExtraRevenue((r) => r + totalAmount);
    setScreen("confirmation");
  };

  const isSplash = screen === "splash";

  const renderScreen = () => {
    switch (screen) {
      case "splash":
        return <SplashScreen onEnter={() => setScreen("onboarding")} />;
      case "onboarding":
        return (
          <OnboardingScreen
            onGetStarted={() => setScreen("role-select")}
            onSkip={() => setScreen("customer-home")}
            onLogin={() => setScreen("sign-in")}
          />
        );
      case "role-select":
        return (
          <RoleSelectScreen
            selectedRole={role}
            onSelectRole={setRole}
            onContinue={() => handleRoleContinue(role)}
            onBack={() => setScreen("onboarding")}
          />
        );
      case "sign-up":
        return (
          <SignUpScreen
            profile={profile}
            onChangeProfile={(patch) => setProfile((p) => ({ ...p, ...patch }))}
            onSubmit={() => setScreen("verify-email")}
            onGoSignIn={() => setScreen("sign-in")}
          />
        );
      case "sign-in":
        return (
          <SignInScreen
            profile={profile}
            onChangeProfile={(patch) => setProfile((p) => ({ ...p, ...patch }))}
            onSignIn={() => handleSwitchRole(role)}
            onGoSignUp={() => setScreen("sign-up")}
          />
        );
      case "verify-email":
        return (
          <VerifyEmailScreen
            email={profile.email}
            onOpenEmail={() => setScreen("profile-setup")}
            onResend={() => notify(`Verification link resent to ${profile.email}`)}
          />
        );
      case "profile-setup":
        return (
          <ProfileSetupScreen
            profile={profile}
            onChangeProfile={(patch) => setProfile((p) => ({ ...p, ...patch }))}
            onSave={() => {
              notify("Profile saved");
              setScreen("customer-home");
            }}
          />
        );
      case "customer-home":
        return (
          <CustomerHomeScreen
            profile={profile}
            search={search}
            vehicles={vehicles}
            onChangeSearch={(patch) => setSearch((s) => ({ ...s, ...patch }))}
            onSearchVehicles={() => setScreen("vehicle-list")}
            onSelectVehicle={(id) => {
              setDraft((d) => ({ ...d, vehicleId: id }));
              setScreen("vehicle-details");
            }}
            onNavigate={setScreen}
            onNotify={notify}
          />
        );
      case "vehicle-list":
        return (
          <VehicleListScreen
            vehicles={vehicles}
            search={search}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSelectVehicle={(id) => {
              setDraft((d) => ({ ...d, vehicleId: id }));
              setScreen("vehicle-details");
            }}
            onBack={() =>
              setScreen(
                role === "staff"
                  ? "staff-home"
                  : role === "admin"
                    ? "admin-home"
                    : "customer-home"
              )
            }
          />
        );
      case "vehicle-details":
        return (
          <VehicleDetailsScreen
            vehicle={selectedVehicle}
            isFavorite={favoriteIds.includes(selectedVehicle.id)}
            onToggleFavorite={() => toggleFavorite(selectedVehicle.id)}
            onBookNow={() => setScreen("booking-details")}
            onBack={() => setScreen("vehicle-list")}
          />
        );
      case "booking-details":
        return (
          <BookingDetailsScreen
            vehicle={selectedVehicle}
            search={search}
            draft={draft}
            taxRatePercent={settings.taxRatePercent}
            onChangeDraft={(patch) => setDraft((d) => ({ ...d, ...patch }))}
            onContinueToPayment={() => setScreen("payment")}
            onBack={() => setScreen("vehicle-details")}
          />
        );
      case "payment":
        return (
          <PaymentScreen
            totalAmount={totalAmount}
            draft={draft}
            onChangeDraft={(patch) => setDraft((d) => ({ ...d, ...patch }))}
            onPayNow={handlePayNow}
            onBack={() => setScreen("booking-details")}
          />
        );
      case "confirmation":
        return (
          <ConfirmationScreen
            bookingId={draft.lastBookingId}
            vehicle={selectedVehicle}
            search={search}
            onViewBooking={() => setScreen("customer-bookings")}
            onNotify={notify}
          />
        );
      case "customer-bookings":
        return (
          <CustomerBookingsScreen
            bookings={bookings}
            onNavigate={(next) => {
              if (next === "customer-home" && role === "staff") {
                setScreen("staff-home");
              } else if (next === "customer-home" && role === "admin") {
                setScreen("admin-home");
              } else {
                setScreen(next);
              }
            }}
          />
        );
      case "customer-chat":
        return <CustomerChatScreen onNavigate={setScreen} />;
      case "customer-profile":
        return (
          <CustomerProfileScreen
            profile={profile}
            onSwitchRole={handleSwitchRole}
            onSignOut={() => setScreen("sign-in")}
            onNavigate={setScreen}
          />
        );
      case "staff-home":
        return (
          <StaffHomeScreen
            onOpenInspection={() => {
              setInspection((prev) => ({ ...prev, step: 1 }));
              setScreen("staff-inspection");
            }}
            onNavigate={setScreen}
            onNotify={notify}
          />
        );
      case "staff-inspection":
        return (
          <StaffInspectionScreen
            vehicle={selectedVehicle}
            inspection={inspection}
            onChangeInspection={(patch) => setInspection((prev) => ({ ...prev, ...patch }))}
            onComplete={() => {
              notify(`Inspection submitted for #${inspection.bookingId}`);
              setScreen("staff-home");
            }}
            onBack={() => setScreen("staff-home")}
          />
        );
      case "admin-home":
        return (
          <AdminHomeScreen
            extraBookingsCount={extraBookingsCount}
            extraRevenue={extraRevenue}
            onNavigate={setScreen}
            onNotify={notify}
          />
        );
      case "admin-menu":
        return (
          <AdminMenuScreen
            onBack={() => setScreen("admin-home")}
            onNavigate={setScreen}
          />
        );
      default:
        return null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-[100dvh] w-full bg-white md:flex md:items-center md:justify-center md:bg-gradient-to-br md:from-[#EEF4FF] md:via-[#F7FAFF] md:to-[#E6EEFF] md:px-6 md:py-5">
      {/* Desktop Studio Presentation Wrapper */}
      <div className="h-[100dvh] w-full md:flex md:h-auto md:max-w-[1160px] md:items-center md:justify-between md:gap-10">
        {/* Left Navigation Panel (Desktop Only) */}
        <aside className="hidden min-w-0 flex-1 flex-col gap-5 md:flex">
          <div>
            <YpLogoFull className="h-12 w-auto" />
            <h1 className="mt-4 text-[30px] leading-tight font-extrabold tracking-tight text-[#0A1633]">
              Unified Mobile App
            </h1>
            <p className="mt-1.5 max-w-[400px] text-[14px] leading-relaxed text-slate-600">
              One app for Customer, Staff, and Admin. Click any screen below to jump straight
              into it or walk through the interactive flow inside the phone.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => notify("iOS App Store preview ready")}
                className="flex h-10 items-center gap-2 rounded-lg bg-black px-3.5 text-left text-white shadow-sm transition hover:bg-neutral-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/brands/apple-white.svg"
                  alt=""
                  className="size-4.5 object-contain"
                  draggable={false}
                />
                <span className="leading-none">
                  <span className="block text-[8px] font-medium text-white/80">
                    Download on the
                  </span>
                  <span className="block text-[12px] font-semibold tracking-tight">
                    App Store
                  </span>
                </span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => notify("Google Play preview ready")}
                className="flex h-10 items-center gap-2 rounded-lg bg-black px-3.5 text-left text-white shadow-sm transition hover:bg-neutral-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/brands/google-play.svg"
                  alt=""
                  className="size-4.5 object-contain"
                  draggable={false}
                />
                <span className="leading-none">
                  <span className="block text-[8px] font-medium uppercase text-white/80">
                    GET IT ON
                  </span>
                  <span className="block text-[12px] font-semibold tracking-tight">
                    Google Play
                  </span>
                </span>
              </motion.button>
            </div>
          </div>

          {/* Role Quick Switch */}
          <div className="flex flex-wrap items-center gap-2">
            {(["customer", "staff", "admin"] as UserRole[]).map((r) => {
              const active = role === r;
              return (
                <motion.button
                  key={r}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSwitchRole(r)}
                  className={cn(
                    "relative h-9 rounded-full px-4 text-[12px] font-bold capitalize transition-colors",
                    active
                      ? "text-white"
                      : "border border-slate-200 bg-white text-[#0B2253] hover:border-[#0E51D9]/40"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="yp-desktop-role"
                      transition={YP_PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-[#0E51D9] shadow-[0_4px_14px_rgba(14,81,217,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{r} View</span>
                </motion.button>
              );
            })}
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#0B2253]/15 bg-[#0B2253] px-4 text-[12px] font-bold text-white transition hover:bg-[#133273] active:scale-[0.97]"
            >
              Open Desktop Admin
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {/* Grouped Screen Jump Grid */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-[0_10px_30px_rgba(11,34,83,0.06)] backdrop-blur-sm">
            {SCREEN_GROUPS.map((group) => (
              <div key={group.title}>
                <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  {group.title}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => {
                    const active = screen === item.id;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          if (item.id.startsWith("staff")) setRole("staff");
                          if (item.id.startsWith("admin")) setRole("admin");
                          if (item.id.startsWith("customer") || item.id === "vehicle-list" || item.id === "vehicle-details" || item.id === "booking-details" || item.id === "payment" || item.id === "confirmation") {
                            setRole("customer");
                          }
                          setScreen(item.id);
                        }}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition-colors",
                          active
                            ? "border-[#0E51D9] bg-[#0E51D9] text-white shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#0E51D9]/40 hover:text-[#0E51D9]"
                        )}
                      >
                        {item.badge && (
                          <span
                            className={cn(
                              "flex size-4 items-center justify-center rounded-full text-[10px] font-bold tabular-nums",
                              active
                                ? "bg-white/25 text-white"
                                : "bg-slate-100 text-slate-500"
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Mobile Device Frame (full-bleed on mobile, phone bezel on desktop) */}
        <main className="relative flex h-[100dvh] w-full shrink-0 flex-col overflow-hidden bg-white md:h-[min(812px,calc(100dvh-2.5rem))] md:w-[390px] md:rounded-[44px] md:border-[10px] md:border-[#0D1321] md:shadow-[0_32px_90px_rgba(11,34,83,0.22)]">
          {/* Status bar overlaid on dark splash screen, stacked on light screens */}
          {isSplash ? (
            <div className="pointer-events-none absolute top-0 right-0 left-0 z-30">
              <PhoneStatusBar dark />
            </div>
          ) : (
            <PhoneStatusBar />
          )}

          {/* In-phone Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={YP_SPRING}
                className="pointer-events-none absolute top-11 right-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#0B2253] px-3.5 py-2.5 text-[12px] font-semibold text-white shadow-lg"
              >
                <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                <span className="truncate">{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={screen}
                custom={direction}
                variants={YP_SCREEN_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: YP_EASE }}
                className="absolute inset-0 h-full w-full bg-white"
              >
                {renderScreen()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Subtle iOS Home Indicator (Desktop Frame Only) */}
          <div
            className={cn(
              "hidden h-4 shrink-0 items-center justify-center md:flex",
              isSplash ? "absolute right-0 bottom-1 left-0 z-30 bg-transparent" : "bg-white"
            )}
          >
            <div
              className={cn(
                "h-1 w-28 rounded-full",
                isSplash ? "bg-white/45" : "bg-slate-900/20"
              )}
            />
          </div>
        </main>
      </div>
    </div>
    </MotionConfig>
  );
}
