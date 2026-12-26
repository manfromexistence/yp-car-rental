'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  Eye,
  EyeOff,
  Mail,
  MailOpen,
  Phone,
  ShieldCheck,
  Upload,
  User,
  Users,
  Lock,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppStore } from '@/store/useAppStore';
import { YpLogo } from '@/components/shell/YpLogo';
import { AuroraBackground } from '@/components/registries/AuroraBackground';
import { ShimmerButton } from '@/components/registries/ShimmerButton';
import { Button, Card, Input, Label } from '@/components/ui/primitives';
import { profileSetupSchema, signInSchema, signUpSchema } from '@/lib/schemas';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

const ROLE_OPTIONS: Array<{
  id: UserRole;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'customer',
    title: 'Customer',
    description: 'Book & manage rentals',
    icon: User,
  },
  {
    id: 'staff',
    title: 'Staff',
    description: 'Handle daily operations',
    icon: Users,
  },
  {
    id: 'admin',
    title: 'Admin',
    description: 'Manage the entire business',
    icon: ShieldCheck,
  },
];

function UploadDropzone({
  label,
  previewUrl,
  onSelect,
}: {
  label: string;
  previewUrl: string | null;
  onSelect: (dataUrl: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-xl border border-dashed px-3.5 py-3 text-left transition-colors',
          previewUrl
            ? 'border-[#10B981] bg-[#ECFDF5]'
            : 'border-[#CBD5E1] bg-white hover:border-[#1D5BFF] hover:bg-[#F5F7FB]'
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={label}
              className="h-9 w-12 shrink-0 rounded-lg border border-white object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EBF1FF] text-[#1D5BFF]">
              <Upload className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#0F172A]">{label}</p>
            <p className="text-[11px] text-[#64748B]">
              {previewUrl ? 'Uploaded · Tap to replace' : 'Tap to upload photo'}
            </p>
          </div>
        </div>
        {previewUrl && <Check className="h-4 w-4 shrink-0 text-[#10B981]" />}
      </button>
    </div>
  );
}

export function OnboardingFlow() {
  const step = useAppStore((s) => s.onboardingStep);
  const setStep = useAppStore((s) => s.setOnboardingStep);
  const authMode = useAppStore((s) => s.authMode);
  const setAuthMode = useAppStore((s) => s.setAuthMode);
  const activeRole = useAppStore((s) => s.activeRole);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const showToast = useAppStore((s) => s.showToast);
  const viewMode = useAppStore((s) => s.viewMode);

  const splashRef = useRef<HTMLDivElement>(null);

  // Auth form local state
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState(profile.email);
  const [showPassword, setShowPassword] = useState(false);
  const [authErrors, setAuthErrors] = useState<Record<string, string>>({});

  // Profile form local state
  const [dob, setDob] = useState(profile.dob);
  const [dobError, setDobError] = useState<string | null>(null);

  // GSAP Splash Entrance
  useEffect(() => {
    if (step !== 'splash' || !splashRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.splash-logo', {
        y: -18,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
      });
      gsap.from('.splash-car', {
        y: 26,
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        delay: 0.15,
        ease: 'power3.out',
      });
      gsap.from('.splash-cta', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        delay: 0.35,
        ease: 'power2.out',
      });
    }, splashRef);
    return () => ctx.revert();
  }, [step]);

  const handleBack = () => {
    if (step === 'welcome') setStep('splash');
    else if (step === 'role') setStep('welcome');
    else if (step === 'auth') setStep('role');
    else if (step === 'verify') setStep('auth');
    else if (step === 'profile') setStep('verify');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErrors({});

    if (authMode === 'signup') {
      const result = signUpSchema.safeParse({ fullName, email, phone, password });
      if (!result.success) {
        const errs: Record<string, string> = {};
        for (const issue of result.error.issues) {
          const key = String(issue.path[0] ?? 'form');
          if (!errs[key]) errs[key] = issue.message;
        }
        setAuthErrors(errs);
        return;
      }
      updateProfile({
        fullName: result.data.fullName,
        email: result.data.email,
        phone: result.data.phone,
        emailVerified: false,
      });
      setStep('verify');
    } else {
      const result = signInSchema.safeParse({ identifier, password });
      if (!result.success) {
        const errs: Record<string, string> = {};
        for (const issue of result.error.issues) {
          const key = String(issue.path[0] ?? 'form');
          if (!errs[key]) errs[key] = issue.message;
        }
        setAuthErrors(errs);
        return;
      }
      if (result.data.identifier.includes('@')) {
        updateProfile({ email: result.data.identifier });
      }
      completeOnboarding(activeRole);
      showToast({
        title: 'Welcome back',
        description: `Signed in to ${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Portal (Demo Mode).`,
        variant: 'success',
      });
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = profileSetupSchema.safeParse({ dob });
    if (!res.success) {
      setDobError(res.error.issues[0]?.message ?? 'Date of birth is required');
      return;
    }
    setDobError(null);
    updateProfile({ dob: res.data.dob, emailVerified: true });
    completeOnboarding(activeRole);
    showToast({
      title: 'Profile saved',
      description: `Launching ${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Portal.`,
      variant: 'success',
    });
  };

  const isDesktopWide = viewMode === 'desktop';

  return (
    <div
      className={cn(
        'flex w-full flex-col',
        isDesktopWide
          ? 'mx-auto min-h-[calc(100vh-6rem)] max-w-md justify-center py-6'
          : 'h-full min-h-[calc(100vh-2rem)] md:min-h-0 flex-1 overflow-y-auto'
      )}
    >
      <AnimatePresence mode="wait">
        {/* STEP 1: SPLASH */}
        {step === 'splash' && (
          <motion.div
            key="splash"
            ref={splashRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'relative flex flex-1 flex-col justify-between overflow-hidden bg-gradient-to-b from-[#071533] via-[#0B1F4B] to-[#081739] px-6 pb-8 pt-12 text-white',
              isDesktopWide && 'min-h-[680px] rounded-3xl shadow-2xl'
            )}
          >
            <AuroraBackground intensity="vivid" />
            <div className="splash-logo relative z-10 flex flex-col items-center pt-6 text-center">
              <YpLogo variant="light" size="lg" stacked />
              <p className="mt-4 max-w-[260px] text-sm text-slate-300">
                One App. Three Roles. Complete Car Rental Management.
              </p>
            </div>

            <div className="splash-car relative z-10 -mx-6 my-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/splash-hero.jpg"
                alt="YP Auto Rental luxury sedan hero"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081739] via-transparent to-[#0B1F4B]/80" />
            </div>

            <div className="splash-cta relative z-10 space-y-3">
              <ShimmerButton
                size="lg"
                className="w-full"
                onClick={() => setStep('welcome')}
              >
                Continue
              </ShimmerButton>
              <button
                type="button"
                onClick={() => completeOnboarding('customer')}
                className="w-full py-2 text-center text-xs font-semibold text-slate-300 transition-colors hover:text-white"
              >
                Skip to Demo Portal
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: WELCOME / ONBOARDING */}
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'flex flex-1 flex-col justify-between bg-white px-6 pb-8 pt-6',
              isDesktopWide && 'min-h-[680px] rounded-3xl border border-[#E6ECF5] shadow-lg'
            )}
          >
            <div className="flex flex-col items-center text-center">
              <YpLogo size="md" stacked className="mt-2" />
              <h1 className="mt-7 text-[28px] font-extrabold leading-[1.18] tracking-tight text-[#0B1F4B] text-balance">
                Rent a Car Easily &amp; Quickly
              </h1>
              <p className="mt-3 max-w-[270px] text-sm leading-relaxed text-[#64748B]">
                Find, book, and drive your favorite car with YP Auto Rental.
              </p>
            </div>

            <div className="my-6 overflow-hidden rounded-2xl bg-[#F8FAFC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/nissan-altima.jpg"
                alt="Pearl white Nissan Altima sedan"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover object-center"
              />
            </div>

            <div>
              <div className="mb-5 flex items-center justify-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-6 rounded-full bg-[#1D5BFF]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
              </div>
              <div className="space-y-2.5">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    setAuthMode('signup');
                    setStep('role');
                  }}
                >
                  Get Started
                </Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setAuthMode('signin');
                      setStep('role');
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => completeOnboarding('customer')}
                  >
                    Skip
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 3: ROLE SELECT */}
        {step === 'role' && (
          <motion.div
            key="role"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'flex flex-1 flex-col justify-between bg-white px-6 pb-8 pt-4',
              isDesktopWide && 'min-h-[680px] rounded-3xl border border-[#E6ECF5] shadow-lg'
            )}
          >
            <div>
              <button
                type="button"
                onClick={handleBack}
                aria-label="Back to welcome"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#F5F7FB]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="mt-2 flex flex-col items-center text-center">
                <YpLogo size="sm" stacked />
                <h1 className="mt-5 text-2xl font-extrabold text-[#0B1F4B]">
                  Choose Your Role
                </h1>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Select how you want to use the app.
                </p>
              </div>

              <div className="mt-7 space-y-3" role="radiogroup" aria-label="Select Role">
                {ROLE_OPTIONS.map((role) => {
                  const Icon = role.icon;
                  const selected = activeRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setActiveRole(role.id)}
                      className={cn(
                        'flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left transition-all',
                        selected
                          ? 'border-[#1D5BFF] bg-[#EBF1FF]/60 shadow-sm'
                          : 'border-[#E6ECF5] bg-white hover:border-[#CBD5E1]'
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                          selected ? 'bg-[#1D5BFF] text-white' : 'bg-[#F1F5F9] text-[#475569]'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#0F172A]">{role.title}</p>
                        <p className="text-xs text-[#64748B]">{role.description}</p>
                      </div>
                      <span
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                          selected ? 'border-[#1D5BFF]' : 'border-[#CBD5E1]'
                        )}
                      >
                        {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#1D5BFF]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 space-y-2.5">
              <Button size="lg" className="w-full" onClick={() => setStep('auth')}>
                Continue
              </Button>
              <button
                type="button"
                onClick={() => completeOnboarding(activeRole)}
                className="w-full py-2 text-center text-xs font-semibold text-[#64748B] hover:text-[#1D5BFF]"
              >
                Enter {activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} Portal Instantly
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: SIGN IN / CREATE ACCOUNT */}
        {step === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'flex flex-1 flex-col justify-between bg-white px-6 pb-8 pt-4',
              isDesktopWide && 'min-h-[680px] rounded-3xl border border-[#E6ECF5] shadow-lg'
            )}
          >
            <div>
              <button
                type="button"
                onClick={handleBack}
                aria-label="Back to role selection"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#F5F7FB]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="mt-1 flex flex-col items-center text-center">
                <YpLogo size="sm" />
                <h1 className="mt-4 text-2xl font-extrabold text-[#0B1F4B]">
                  {authMode === 'signup' ? 'Create Account' : 'Sign In'}
                </h1>
                <p className="mt-1 text-xs text-[#64748B]">
                  {authMode === 'signup'
                    ? `Register as ${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)}`
                    : 'Access your YP Auto Rental account'}
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="mt-6 space-y-3.5" noValidate>
                {authMode === 'signup' ? (
                  <>
                    <div>
                      <Label htmlFor="auth-fullname">Full Name</Label>
                      <div className="relative mt-1">
                        <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                        <Input
                          id="auth-fullname"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full Name"
                          className="pl-10"
                        />
                      </div>
                      {authErrors.fullName && (
                        <p className="mt-1 text-xs font-medium text-[#EF4444]">
                          {authErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="auth-email">Email Address</Label>
                      <div className="relative mt-1">
                        <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                        <Input
                          id="auth-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tahajjud@email.com"
                          className="pl-10"
                        />
                      </div>
                      {authErrors.email && (
                        <p className="mt-1 text-xs font-medium text-[#EF4444]">
                          {authErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="auth-phone">Phone Number</Label>
                      <div className="relative mt-1">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                        <Input
                          id="auth-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 (305) 555-0194"
                          className="pl-10"
                        />
                      </div>
                      {authErrors.phone && (
                        <p className="mt-1 text-xs font-medium text-[#EF4444]">
                          {authErrors.phone}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div>
                    <Label htmlFor="auth-identifier">Email or Phone</Label>
                    <div className="relative mt-1">
                      <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                      <Input
                        id="auth-identifier"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Email or Phone"
                        className="pl-10"
                      />
                    </div>
                    {authErrors.identifier && (
                      <p className="mt-1 text-xs font-medium text-[#EF4444]">
                        {authErrors.identifier}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <Label htmlFor="auth-password">Password</Label>
                  <div className="relative mt-1">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                    <Input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password (min 6 chars)"
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-2 flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F5F7FB]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {authErrors.password && (
                    <p className="mt-1 text-xs font-medium text-[#EF4444]">
                      {authErrors.password}
                    </p>
                  )}
                </div>

                {authMode === 'signin' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        showToast({
                          title: 'Reset link sent',
                          description: 'Check your email inbox to reset your password.',
                          variant: 'info',
                        })
                      }
                      className="text-xs font-semibold text-[#1D5BFF] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                <Button type="submit" size="lg" className="mt-2 w-full">
                  {authMode === 'signup' ? 'Sign Up' : 'Sign In'}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3 text-[11px] font-medium text-[#94A3B8]">
                <span className="h-px flex-1 bg-[#E6ECF5]" />
                Or continue with
                <span className="h-px flex-1 bg-[#E6ECF5]" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => {
                    updateProfile({ emailVerified: true });
                    completeOnboarding(activeRole);
                    showToast({
                      title: 'Signed in with Google',
                      description: 'Demo session activated.',
                      variant: 'success',
                    });
                  }}
                >
                  <span className="text-sm font-extrabold text-[#1D5BFF]">G</span>
                  Google
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    updateProfile({ emailVerified: true });
                    completeOnboarding(activeRole);
                    showToast({
                      title: 'Signed in with Apple',
                      description: 'Demo session activated.',
                      variant: 'success',
                    });
                  }}
                >
                  <Car className="h-4 w-4 text-[#0F172A]" />
                  Apple
                </Button>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[#64748B]">
              {authMode === 'signup' ? 'Already have an account? ' : 'New to YP Auto Rental? '}
              <button
                type="button"
                onClick={() => {
                  setAuthErrors({});
                  setAuthMode(authMode === 'signup' ? 'signin' : 'signup');
                }}
                className="font-bold text-[#1D5BFF] hover:underline"
              >
                {authMode === 'signup' ? 'Sign In' : 'Create Account'}
              </button>
            </p>
          </motion.div>
        )}

        {/* STEP 5: VERIFY EMAIL */}
        {step === 'verify' && (
          <motion.div
            key="verify"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'flex flex-1 flex-col justify-between bg-white px-6 pb-8 pt-4 text-center',
              isDesktopWide && 'min-h-[680px] rounded-3xl border border-[#E6ECF5] shadow-lg'
            )}
          >
            <div className="flex justify-start">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Back to sign up"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#F5F7FB]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col items-center px-2">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EBF1FF] text-[#1D5BFF]">
                <MailOpen className="h-10 w-10" strokeWidth={1.7} />
              </div>
              <h1 className="mt-6 text-2xl font-extrabold text-[#0B1F4B]">
                Verify Your Email
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                We&apos;ve sent a verification link to
              </p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{profile.email}</p>
            </div>

            <div className="space-y-2.5">
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  updateProfile({ emailVerified: true });
                  showToast({
                    title: 'Email verified',
                    description: `${profile.email} confirmed.`,
                    variant: 'success',
                  });
                  setStep('profile');
                }}
              >
                Open Email
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() =>
                  showToast({
                    title: 'Verification email resent',
                    description: `New link sent to ${profile.email}.`,
                    variant: 'info',
                  })
                }
              >
                Resend Email
              </Button>
            </div>
          </motion.div>
        )}

        {/* STEP 6: COMPLETE PROFILE */}
        {step === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'flex flex-1 flex-col justify-between bg-white px-6 pb-8 pt-4',
              isDesktopWide && 'min-h-[680px] rounded-3xl border border-[#E6ECF5] shadow-lg'
            )}
          >
            <div>
              <button
                type="button"
                onClick={handleBack}
                aria-label="Back to verification"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#F5F7FB]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="mt-1 flex flex-col items-center text-center">
                <YpLogo size="sm" />
                <h1 className="mt-4 text-2xl font-extrabold text-[#0B1F4B]">
                  Complete Your Profile
                </h1>
                <div className="mt-4 flex h-18 w-18 items-center justify-center rounded-full bg-[#EBF1FF] text-xl font-extrabold text-[#1D5BFF]">
                  {profile.avatarInitials}
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="mt-6 space-y-3">
                <div>
                  <Label htmlFor="profile-dob">Date of Birth</Label>
                  <div className="relative mt-1">
                    <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                    <Input
                      id="profile-dob"
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {dobError && (
                    <p className="mt-1 text-xs font-medium text-[#EF4444]">{dobError}</p>
                  )}
                </div>

                <UploadDropzone
                  label="Driver's License (Front)"
                  previewUrl={profile.licenseFrontUrl}
                  onSelect={(dataUrl) => updateProfile({ licenseFrontUrl: dataUrl })}
                />
                <UploadDropzone
                  label="Driver's License (Back)"
                  previewUrl={profile.licenseBackUrl}
                  onSelect={(dataUrl) => updateProfile({ licenseBackUrl: dataUrl })}
                />
                <UploadDropzone
                  label="ID / Passport (Optional)"
                  previewUrl={profile.idPassportUrl}
                  onSelect={(dataUrl) => updateProfile({ idPassportUrl: dataUrl })}
                />

                <Card className="bg-[#F5F7FB] p-3 text-[11px] text-[#64748B]">
                  Documents are stored locally in your browser session for demo preview.
                </Card>

                <Button type="submit" size="lg" className="mt-2 w-full">
                  Save &amp; Continue
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
