'use client';
import {mobileWP,wp} from '@/lib/native-bridge';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MailCheck,
  Phone,
  Plus,
  ShieldCheck,
  Upload,
  User,
  UserRound,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/lib/types';

type Step = 'splash' | 'welcome' | 'role' | 'signup' | 'signin' | 'verify' | 'profile';

const ROLE_OPTIONS: Array<{
  id: UserRole;
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'customer', title: 'Customer', description: 'Book & manage rentals', icon: UserRound },
  { id: 'staff', title: 'Staff', description: 'Daily operations', icon: Users },
  { id: 'admin', title: 'Admin', description: 'Manage the business', icon: ShieldCheck },
];

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.6-.2-2.3H12v4.4h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5H1.4v3C3.4 21.3 7.4 24 12 24z" />
      <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4v-3H1.4C.5 8.4 0 10.1 0 12s.5 3.6 1.4 5.4l3.8-3z" />
      <path fill="#EA4335" d="M12 4.7c2.3 0 3.8 1 4.7 1.8l3.4-3.3C18 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.6l3.8 3c.9-2.9 3.6-4.9 6.8-4.9z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="15" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.1-2.01-3.77-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.79 1.3 10.34.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.81 1.4-.02 2.28-1.27 3.13-2.52.99-1.45 1.4-2.85 1.42-2.92-.03-.01-2.72-1.04-2.75-4.14zM14.44 4.9c.71-.86 1.19-2.06 1.06-3.25-1.02.04-2.26.68-2.99 1.54-.66.76-1.23 1.98-1.08 3.15 1.14.09 2.3-.58 3.01-1.44z" />
    </svg>
  );
}

export function Onboarding({ onDone }: { onDone: () => void }) {
  const activeRole = useAppStore((s) => s.activeRole);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const showToast = useAppStore((s) => s.showToast);
  const setAuthMode = useAppStore((s) => s.setAuthMode);

  const [step, setStep] = useState<Step>('splash');
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [email, setEmail] = useState(mobileWP ? '' : profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signinId, setSigninId] = useState(mobileWP ? '' : profile.email || '');
  const [signinPassword, setSigninPassword] = useState('');
  const [showSigninPassword, setShowSigninPassword] = useState(false);
  const [busy,setBusy]=useState(false)
  const [authError, setAuthError] = useState<string | null>(null);
  const [dob, setDob] = useState(profile.dob || '');
  const [dobError, setDobError] = useState<string | null>(null);
  const [licenseFront, setLicenseFront] = useState<string | null>(profile.licenseFrontUrl);
  const [licenseBack, setLicenseBack] = useState<string | null>(profile.licenseBackUrl);
  const [idPassport, setIdPassport] = useState<string | null>(profile.idPassportUrl);
  const [avatar, setAvatar] = useState<string | null>(null);

  const avatarInput = useRef<HTMLInputElement>(null);
  const frontInput = useRef<HTMLInputElement>(null);
  const backInput = useRef<HTMLInputElement>(null);
  const idInput = useRef<HTMLInputElement>(null);

  // Splash auto-advances like the reference launch screen.
  useEffect(() => {
    if (step !== 'splash') return;
    const timer = setTimeout(() => setStep('welcome'), 1800);
    return () => clearTimeout(timer);
  }, [step]);

  const pickFile = (setter: (v: string | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const finish = (role?: UserRole) => {
    completeOnboarding(role ?? activeRole);
    onDone();
  };

  /* 1. SPLASH */
  if (step === 'splash') {
    return (
      <div className="ma-splash" onClick={() => setStep('welcome')} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setStep('welcome'); }}
      >
        <img src="/images/yp-logo-white.png" alt="YP Auto Rental" className="ma-splash__logo" />
        <p className="ma-splash__tag">Auto Rental</p>
        <div className="ma-splash__glow" aria-hidden="true" />
        <img src="/images/splash-hero.jpg" alt="" className="ma-splash__car" aria-hidden="true" />
      </div>
    );
  }

  /* 2. WELCOME / ONBOARDING */
  if (step === 'welcome') {
    return (
      <div className="ma-onboard ma-anim" key="welcome">
        <div className="ma-onboard__top">
          <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
          <h1 className="ma-onboard__title" style={{ marginTop: 26 }}>
            Rent a Car Easily &amp; Quickly
          </h1>
          <p className="ma-onboard__sub">
            Find, book, and drive your favorite car with YP Auto Rental.
          </p>
        </div>
        <div className="ma-onboard__car">
          <img src="/images/nissan-altima.jpg" alt="YP Auto Rental sedan" />
        </div>
        <div className="ma-onboard__spacer" />
        <div className="ma-dots" aria-hidden="true">
          <span className="ma-dot ma-dot--active" />
          <span className="ma-dot" />
          <span className="ma-dot" />
        </div>
        <div className="ma-onboard__actions">
          <button type="button" className="ma-btn" onClick={() => { setAuthMode('signup'); setStep('role'); }}>
            Get Started
          </button>
          <button type="button" className="ma-onboard__skip" onClick={() => mobileWP ? setStep('signin') : finish('customer')}>
            {mobileWP ? 'Sign In' : 'Skip'}
          </button>
        </div>
      </div>
    );
  }

  /* 3. ROLE SELECT */
  if (step === 'role') {
    return (
      <div className="ma-onboard ma-anim" key="role">
        <div className="ma-onboard__top">
          <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
          <h1 className="ma-onboard__title">Choose Your Role</h1>
          <p className="ma-onboard__sub">Select how you want to use the app.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 26 }} role="radiogroup" aria-label="Select role">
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
                className={`ma-rolecard ${selected ? 'ma-rolecard--active' : ''}`}
              >
                <span className="ma-rolecard__icon"><Icon size={21} /></span>
                <span className="ma-rolecard__body">
                  <span className="ma-rolecard__title">{role.title}</span>
                  <span className="ma-rolecard__desc">{role.description}</span>
                </span>
                <span className={`ma-radio ${selected ? 'ma-radio--on' : ''}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <div className="ma-onboard__spacer" />
        <div className="ma-onboard__actions">
          <button type="button" className="ma-btn" onClick={() => { setAuthMode('signup'); setAuthError(null); setStep(mobileWP?'signin':'signup'); }}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  /* 4. CREATE ACCOUNT */
  if (step === 'signup') {
    const submit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!fullName.trim()) return setAuthError('Please enter your full name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setAuthError('Please enter a valid email address.');
      if (!phone.trim()) return setAuthError('Please enter your phone number.');
      if (password.length < 6) return setAuthError('Password must be at least 6 characters.');
      setAuthError(null);
      updateProfile({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim() });
      setAuthMode('signup');
      setStep('verify');
    };
    return (
      <div className="ma-onboard ma-anim" key="signup">
        <div className="ma-onboard__top">
          <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
          <h1 className="ma-onboard__title">Create Account</h1>
        </div>
        <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
          <div className="ma-field">
            <div className="ma-inputwrap">
              <User size={17} />
              <input className="ma-input ma-input--icon" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-label="Full Name" autoComplete="name" />
            </div>
          </div>
          <div className="ma-field">
            <div className="ma-inputwrap">
              <Mail size={17} />
              <input className="ma-input ma-input--icon" type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email Address" autoComplete="email" />
            </div>
          </div>
          <div className="ma-field">
            <div className="ma-inputwrap">
              <Phone size={17} />
              <input className="ma-input ma-input--icon" type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone Number" autoComplete="tel" />
            </div>
          </div>
          <div className="ma-field">
            <div className="ma-inputwrap">
              <Lock size={17} />
              <input
                className="ma-input ma-input--icon ma-input--action"
                type={showPassword ? 'text' : 'password'}
                placeholder={mobileWP?'Application password':'Password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-label="Password"
                autoComplete="new-password"
              />
              <button type="button" className="ma-input-action" style={{ left: 'auto' }} onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          {authError && <p className="ma-error" role="alert">{authError}</p>}
          <button type="submit" className="ma-btn" style={{ marginTop: 4 }}>Sign Up</button>
        </form>
        <div className="ma-divider-text">Or continue with</div>
        <div className="ma-oauth">
          <button
            type="button"
            className="ma-oauth__btn"
            onClick={() => {
              updateProfile({ fullName: fullName.trim() || 'Tahajjud Rahman', email: email.trim() || 'tahajjud@email.com', phone: phone.trim() || '+1 (305) 555-0142' });
              setStep('verify');
            }}
          >
            <GoogleMark /> Google
          </button>
          <button
            type="button"
            className="ma-oauth__btn"
            onClick={() => {
              updateProfile({ fullName: fullName.trim() || 'Tahajjud Rahman', email: email.trim() || 'tahajjud@email.com', phone: phone.trim() || '+1 (305) 555-0142' });
              setStep('verify');
            }}
          >
            <AppleMark /> Apple
          </button>
        </div>
        <p className="ma-footer-link">
          Already have an account?
          <button type="button" onClick={() => { setAuthError(null); setStep('signin'); }}>Sign In</button>
        </p>
      </div>
    );
  }

  /* SIGN IN */
  if (step === 'signin') {
    const submit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!signinId.trim() || signinPassword.length < 4) {
        setAuthError(mobileWP?'Enter WordPress credentials.':'Enter your email or phone and password to sign in.');
        return;
      }
      setAuthError(null);
      if(mobileWP){
        if(busy)return
        setBusy(true)
        try{
          const user=await wp.login(signinId.trim(),signinPassword)
          const vehicles=await wp.vehicles()
          const bookings=await wp.bookings()
          if(!['admin','staff','customer'].includes(user.role))throw new Error('Unknown role')
          const overview=user.role==='admin'?await wp.overview():undefined
          useAppStore.setState({vehicles,bookings,overview,notifications:[],customers:[]})
          updateProfile({fullName:user.fullName,email:user.email,phone:''})
          finish(user.role)
        }catch(err){setAuthError(String(err))}
        finally{setBusy(false);setSigninPassword('')}
        return
      }
      updateProfile({
        fullName: profile.fullName || 'Tahajjud Rahman',
        email: signinId.includes('@') ? signinId.trim() : profile.email || 'tahajjud@email.com',
        emailVerified: true,
      });
      finish();
    };
    return (
      <div className="ma-onboard ma-anim" key="signin">
        <div className="ma-onboard__top">
          <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
          <h1 className="ma-onboard__title">Sign In</h1>
          <p className="ma-onboard__sub">Access your YP Auto Rental account</p>
        </div>
        <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
          <div className="ma-inputwrap">
            <Mail size={17} />
            <input className="ma-input ma-input--icon" placeholder={mobileWP?'WordPress username or email':'Email or Phone'} value={signinId} onChange={(e) => setSigninId(e.target.value)} aria-label="Email or Phone" autoComplete="username" />
          </div>
          <div className="ma-inputwrap">
            <Lock size={17} />
            <input
              className="ma-input ma-input--icon ma-input--action"
              type={showSigninPassword ? 'text' : 'password'}
              placeholder={mobileWP?'Application password':'Password'}
              value={signinPassword}
              onChange={(e) => setSigninPassword(e.target.value)}
              aria-label="Password"
              autoComplete="current-password"
            />
            <button type="button" className="ma-input-action" style={{ left: 'auto' }} onClick={() => setShowSigninPassword((v) => !v)} aria-label={showSigninPassword ? 'Hide password' : 'Show password'}>
              {showSigninPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <div style={{ textAlign: 'right' }}>
            <button
              type="button"
              className="ma-link"
              onClick={() => mobileWP ? setAuthError("Reset your password on WordPress.") : showToast({ title: 'Password reset link sent', description: 'Check your email for reset instructions.', variant: 'info' })}
            >
              Forgot Password?
            </button>
          </div>
          {authError && <p className="ma-error" role="alert">{authError}</p>}
          <button type="submit" disabled={busy} className="ma-btn" style={{ marginTop: 2 }}>Sign In</button>
        </form>
        <p className="ma-footer-link">
          {mobileWP?'Use your WordPress application password.':"Don't have an account?"}
          <button type="button" onClick={() => { setAuthError(null); setStep('role'); }}>{mobileWP?'Choose role':'Create Account'}</button>
        </p>
      </div>
    );
  }

  /* 5. VERIFY EMAIL */
  if (step === 'verify') {
    const targetEmail = profile.email || email || 'tahajjud@email.com';
    return (
      <div className="ma-onboard ma-anim" key="verify">
        <div className="ma-onboard__top">
          <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
        </div>
        <div className="ma-verify-icon" aria-hidden="true">
          <MailCheck size={48} strokeWidth={1.6} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1 className="ma-h1">Verify Your Email</h1>
          <p className="ma-sub" style={{ marginTop: 8 }}>
            We&apos;ve sent a verification link to
            <br />
            <strong style={{ color: '#0f172a' }}>{targetEmail}</strong>
          </p>
        </div>
        <div className="ma-onboard__spacer" />
        <div className="ma-onboard__actions">
          <button type="button" className="ma-btn" onClick={() => setStep('profile')}>Open Email</button>
          <button
            type="button"
            className="ma-btn ma-btn--outline"
            onClick={() => showToast({ title: 'Verification email resent', description: `Sent to ${targetEmail}`, variant: 'success' })}
          >
            Resend Email
          </button>
        </div>
      </div>
    );
  }

  /* 6. COMPLETE PROFILE */
  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob) {
      setDobError('Date of birth is required');
      return;
    }
    setDobError(null);
    updateProfile({
      dob,
      licenseFrontUrl: licenseFront,
      licenseBackUrl: licenseBack,
      idPassportUrl: idPassport,
      emailVerified: true,
      fullName: profile.fullName || fullName || 'Tahajjud Rahman',
      email: profile.email || email || 'tahajjud@email.com',
    });
    finish();
  };

  const uploadRow = (
    label: string,
    preview: string | null,
    setter: (v: string | null) => void,
    ref: React.RefObject<HTMLInputElement | null>,
    Icon: React.ComponentType<{ size?: number }>,
  ) => (
    <>
      <input ref={ref} type="file" accept="image/*" hidden onChange={pickFile(setter)} />
      <button type="button" className="ma-uploadrow" onClick={() => ref.current?.click()}>
        {preview ? (
          <img src={preview} alt={label} className="ma-uploadrow__thumb" />
        ) : (
          <span className="ma-uploadrow__icon"><Icon size={16} /></span>
        )}
        <span style={{ flex: 1 }}>{label}</span>
        {preview ? <Check size={16} className="ma-uploadrow__check" /> : <Upload size={16} color="#94a3b8" />}
      </button>
    </>
  );

  return (
    <div className="ma-onboard ma-anim" key="profile" style={{ paddingBottom: 28 }}>
      <div className="ma-onboard__top">
        <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-onboard__logo" />
        <h1 className="ma-onboard__title">Complete Your Profile</h1>
      </div>
      <form onSubmit={saveProfile} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input ref={avatarInput} type="file" accept="image/*" hidden onChange={pickFile(setAvatar)} />
        <button
          type="button"
          className="ma-avatar"
          onClick={() => avatarInput.current?.click()}
          aria-label="Upload profile photo"
          style={{ border: 'none', padding: 0, cursor: 'pointer' }}
        >
          {avatar ? <img src={avatar} alt="Profile" /> : <UserRound size={40} />}
          <span className="ma-avatar__plus"><Plus size={14} strokeWidth={3} /></span>
        </button>

        <div className="ma-field" style={{ marginTop: 10 }}>
          <span className="ma-label">Date of Birth</span>
          <div className="ma-inputwrap">
            <Calendar size={17} />
            <input
              className="ma-input ma-input--icon"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              aria-label="Date of Birth"
            />
          </div>
          {dobError && <p className="ma-error" role="alert">{dobError}</p>}
        </div>

        {uploadRow("Driver's License (Front)", licenseFront, setLicenseFront, frontInput, CreditCard)}
        {uploadRow("Driver's License (Back)", licenseBack, setLicenseBack, backInput, CreditCard)}
        {uploadRow('ID / Passport (Optional)', idPassport, setIdPassport, idInput, Upload)}

        <button type="submit" className="ma-btn" style={{ marginTop: 8 }}>Save &amp; Continue</button>
      </form>
    </div>
  );
}
