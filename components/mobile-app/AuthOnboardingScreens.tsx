"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Check,
  CloudUpload,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MailOpen,
  Phone,
  ShieldCheck,
  User,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { YpLogoFull, YpLogoMark } from "./Logo";
import { YP_EASE, YP_POP_SPRING } from "./motion";
import type { MobileUserProfile, ScreenId, UserRole } from "./types";

const PRIMARY_BTN =
  "flex h-12 w-full items-center justify-center rounded-xl bg-[#0E51D9] px-4 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(14,81,217,0.28)] transition active:scale-[0.985] hover:bg-[#0B43B8]";

const OUTLINE_BTN =
  "flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-[#0B2253] transition active:scale-[0.985] hover:bg-slate-50";

export function SplashScreen({
  onEnter,
}: {
  onEnter: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onEnter}
      aria-label="Enter YP Auto Rental"
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#061536] text-white"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/splash-hero-car.jpg"
        alt="YP Auto Rental luxury sedan"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B2253]/85 via-[#07183D]/55 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: YP_EASE }}
        className="relative z-10 mt-28 flex flex-col items-center px-6"
      >
        <YpLogoFull variant="dark" className="h-24 w-auto drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: YP_EASE }}
        className="relative z-10 mb-8 flex flex-col items-center gap-2"
      >
        <span className="rounded-full bg-white/10 px-4 py-1 text-[11px] font-medium text-white/75 backdrop-blur-sm">
          Tap to continue
        </span>
      </motion.div>
    </button>
  );
}

const ONBOARDING_SLIDES = [
  {
    title: "Rent a Car\nEasily & Quickly",
    desc: "Find, book, and drive your favorite car with YP Auto Rental.",
  },
  {
    title: "Instant Airport\n& City Pickup",
    desc: "Pick up in Miami, Brickell, South Beach, or straight at MIA.",
  },
  {
    title: "One App for\nEvery Rental",
    desc: "Manage trips, inspections, contracts, and fleet in real time.",
  },
];

export function OnboardingScreen({
  onGetStarted,
  onSkip,
  onLogin,
}: {
  onGetStarted: () => void;
  onSkip: () => void;
  onLogin: () => void;
}) {
  const [slide, setSlide] = React.useState(0);
  const current = ONBOARDING_SLIDES[slide];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white px-6 pt-8 pb-6">
      <div className="flex flex-col items-center text-center">
        <YpLogoFull className="h-14 w-auto" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22, ease: YP_EASE }}
            className="flex flex-col items-center"
          >
            <h1 className="mt-7 whitespace-pre-line text-[28px] leading-[1.16] font-extrabold tracking-tight text-[#0A1633]">
              {current.title}
            </h1>
            <p className="mt-3 max-w-[260px] text-[14px] leading-relaxed text-slate-500">
              {current.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative my-2 flex flex-1 flex-col items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/onboarding-white-sedan.jpg"
          alt="White sedan ready to rent"
          className="w-full max-w-[330px] object-contain"
        />
        <div className="mt-3 flex items-center gap-1.5">
          {ONBOARDING_SLIDES.map((_, idx) => (
            <motion.button
              key={idx}
              type="button"
              layout
              whileTap={{ scale: 0.9 }}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlide(idx)}
              transition={{ duration: 0.24, ease: YP_EASE }}
              className={cn(
                "h-1.5 rounded-full transition-colors",
                slide === idx ? "w-5 bg-[#0E51D9]" : "w-1.5 bg-slate-200"
              )}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button type="button" onClick={onGetStarted} className={PRIMARY_BTN}>
          Get Started
        </button>
        <button type="button" onClick={onSkip} className={cn(OUTLINE_BTN, "h-11")}>
          Skip
        </button>
        <button
          type="button"
          onClick={onLogin}
          className="mt-0.5 text-center text-[13px] font-semibold text-[#0B2253] hover:text-[#0E51D9]"
        >
          Login
        </button>
      </div>
    </div>
  );
}

export function RoleSelectScreen({
  selectedRole,
  onSelectRole,
  onContinue,
  onBack,
}: {
  selectedRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onContinue: () => void;
  onBack?: () => void;
}) {
  const roles: Array<{
    id: UserRole;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "customer",
      title: "Customer",
      desc: "Book & manage rentals",
      icon: User,
    },
    {
      id: "staff",
      title: "Staff",
      desc: "Daily operations",
      icon: UserCog,
    },
    {
      id: "admin",
      title: "Admin",
      desc: "Manage the business",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white px-5 pt-6 pb-6">
      <div>
        <div className="relative flex items-center justify-center">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="absolute left-0 flex size-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="size-5" />
            </button>
          )}
          <YpLogoMark className="h-9 w-auto" />
        </div>

        <div className="mt-7 text-center">
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#0A1633]">
            Choose Your Role
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-500">
            Select how you want to use the app.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          {roles.map((role) => {
            const Icon = role.icon;
            const active = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onSelectRole(role.id)}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-2xl border px-4 py-4 text-left transition",
                  active
                    ? "border-[#0E51D9] bg-[#F4F8FF] ring-1 ring-[#0E51D9]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                )}
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    active
                      ? "bg-[#0E51D9] text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-[#0A1633]">
                    {role.title}
                  </span>
                  <span className="block text-[12px] text-slate-500">
                    {role.desc}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    active ? "border-[#0E51D9]" : "border-slate-300"
                  )}
                >
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={YP_POP_SPRING}
                        className="size-2.5 rounded-full bg-[#0E51D9]"
                      />
                    )}
                  </AnimatePresence>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={onContinue} className={PRIMARY_BTN}>
        Continue
      </button>
    </div>
  );
}

export function SignUpScreen({
  profile,
  onChangeProfile,
  onSubmit,
  onGoSignIn,
}: {
  profile: MobileUserProfile;
  onChangeProfile: (patch: Partial<MobileUserProfile>) => void;
  onSubmit: () => void;
  onGoSignIn: () => void;
}) {
  const [showPw, setShowPw] = React.useState(false);
  const [password, setPassword] = React.useState("YpRental2026!");

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-y-auto bg-white px-5 pt-6 pb-6">
      <div>
        <div className="flex justify-center">
          <YpLogoMark className="h-9 w-auto" />
        </div>
        <h1 className="mt-5 text-center text-[24px] font-extrabold tracking-tight text-[#0A1633]">
          Create Account
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="mt-6 flex flex-col gap-3"
        >
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Full Name"
              value={profile.fullName}
              onChange={(e) => onChangeProfile({ fullName: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
          </div>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              placeholder="Email Address"
              value={profile.email}
              onChange={(e) => onChangeProfile({ email: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
          </div>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="tel"
              placeholder="Phone Number"
              value={profile.phone}
              onChange={(e) => onChangeProfile({ phone: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPw ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
            >
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          <button type="submit" className={cn(PRIMARY_BTN, "mt-2")}>
            Sign Up
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          Or continue with
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onSubmit}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-[#0A1633] shadow-2xs transition hover:bg-slate-50 active:scale-[0.985]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/brands/google.svg"
              alt="Google"
              className="size-[18px] object-contain"
              draggable={false}
            />
            Google
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-[#0A1633] shadow-2xs transition hover:bg-slate-50 active:scale-[0.985]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/brands/apple.svg"
              alt="Apple"
              className="size-[18px] object-contain"
              draggable={false}
            />
            Apple
          </button>
        </div>
      </div>

      <p className="mt-5 text-center text-[13px] text-slate-500">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onGoSignIn}
          className="font-bold text-[#0E51D9] hover:underline"
        >
          Sign In
        </button>
      </p>
    </div>
  );
}

export function SignInScreen({
  profile,
  onChangeProfile,
  onSignIn,
  onGoSignUp,
}: {
  profile: MobileUserProfile;
  onChangeProfile: (patch: Partial<MobileUserProfile>) => void;
  onSignIn: () => void;
  onGoSignUp: () => void;
}) {
  const [showPw, setShowPw] = React.useState(false);
  const [password, setPassword] = React.useState("YpRental2026!");

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white px-5 pt-8 pb-6">
      <div>
        <div className="flex justify-center">
          <YpLogoFull className="h-12 w-auto" />
        </div>
        <div className="mt-7 text-center">
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#0A1633]">
            Sign In
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Access your YP Auto Rental account
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSignIn();
          }}
          className="mt-7 flex flex-col gap-3.5"
        >
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Email or Phone"
              value={profile.email}
              onChange={(e) => onChangeProfile({ email: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPw ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-10 text-[14px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
            >
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={onSignIn}
              className="text-xs font-semibold text-[#0E51D9] hover:underline"
            >
              Forgot Password?
            </button>
          </div>
          <button type="submit" className={cn(PRIMARY_BTN, "mt-2")}>
            Sign In
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={onGoSignUp}
        className="text-center text-[13px] font-bold text-[#0A1633] hover:text-[#0E51D9]"
      >
        Create Account
      </button>
    </div>
  );
}

export function VerifyEmailScreen({
  email,
  onOpenEmail,
  onResend,
}: {
  email: string;
  onOpenEmail: () => void;
  onResend: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-white px-6 text-center">
      <div className="flex size-24 items-center justify-center rounded-3xl bg-[#EEF4FF] text-[#0E51D9]">
        <MailOpen className="size-12 stroke-[1.75]" />
      </div>
      <h1 className="mt-7 text-[24px] font-extrabold tracking-tight text-[#0A1633]">
        Verify Your Email
      </h1>
      <p className="mt-2.5 max-w-[260px] text-[14px] leading-relaxed text-slate-500">
        We&apos;ve sent a verification link to{" "}
        <span className="font-semibold text-[#0A1633]">
          {email || "tahajjud@email.com"}
        </span>
      </p>

      <div className="mt-8 flex w-full flex-col gap-3">
        <button type="button" onClick={onOpenEmail} className={PRIMARY_BTN}>
          Open Email
        </button>
        <button type="button" onClick={onResend} className={OUTLINE_BTN}>
          Resend Email
        </button>
      </div>
    </div>
  );
}

export function ProfileSetupScreen({
  profile,
  onChangeProfile,
  onSave,
}: {
  profile: MobileUserProfile;
  onChangeProfile: (patch: Partial<MobileUserProfile>) => void;
  onSave: () => void;
}) {
  const uploadItems: Array<{
    key: "licenseFront" | "licenseBack" | "idPassport";
    label: string;
  }> = [
    { key: "licenseFront", label: "Driver's License (Front)" },
    { key: "licenseBack", label: "Driver's License (Back)" },
    { key: "idPassport", label: "ID / Passport (Optional)" },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-y-auto bg-white px-5 pt-6 pb-6">
      <div>
        <div className="flex justify-center">
          <YpLogoMark className="h-9 w-auto" />
        </div>
        <h1 className="mt-5 text-center text-[22px] font-extrabold tracking-tight text-[#0A1633]">
          Complete Your Profile
        </h1>

        <div className="mt-5 flex justify-center">
          <div className="relative flex size-24 items-center justify-center rounded-full bg-[#E5EAF2] text-[#8B97AC]">
            <User className="size-12" />
            <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#0E51D9] text-lg font-bold text-white shadow-sm">
              +
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Date of Birth"
              value={profile.dob}
              onChange={(e) => onChangeProfile({ dob: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-[13px] text-[#0A1633] outline-none focus:border-[#0E51D9]"
            />
          </div>

          {uploadItems.map((item) => {
            const attached = Boolean(profile[item.key]);
            return (
              <label
                key={item.key}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-between rounded-xl border px-3.5 transition",
                  attached
                    ? "border-emerald-300 bg-emerald-50/70"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                )}
              >
                <span className="flex items-center gap-2.5 text-[13px] font-medium text-slate-700">
                  <AnimatePresence mode="wait" initial={false}>
                    {attached ? (
                      <motion.span
                        key="checked"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={YP_POP_SPRING}
                        className="flex items-center justify-center"
                      >
                        <Check className="size-4 text-emerald-600" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="upload"
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.85, opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="flex items-center justify-center"
                      >
                        <CloudUpload className="size-4 text-slate-400" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span className="truncate">
                    {attached ? `${item.label} attached` : item.label}
                  </span>
                </span>
                <CloudUpload
                  className={cn(
                    "size-4 shrink-0",
                    attached ? "text-emerald-600" : "text-[#0E51D9]"
                  )}
                />
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onChangeProfile({ [item.key]: file.name });
                  }}
                />
              </label>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={onSave} className={cn(PRIMARY_BTN, "mt-5")}>
        Save &amp; Continue
      </button>
    </div>
  );
}

export type AuthScreenNavigate = (screen: ScreenId) => void;
