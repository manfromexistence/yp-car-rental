import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './mobile-app.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { cn } from "@/lib/utils";
import GlobalDock from "@/components/GlobalDock";

const geist = localFont({
  src: './fonts/geist-latin-wght-normal.woff2',
  variable: '--font-sans',
  display: 'swap',
});

const plusJakarta = localFont({
  src: './fonts/plus-jakarta-sans-latin-wght-normal.woff2',
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = process.env.APP_URL;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl && /^https?:\/\//.test(siteUrl) ? siteUrl : 'http://localhost:3000'),
  title: 'YP Auto Rental',
  description:
    'One App. Three Roles. Complete Car Rental Management for Customers, Staff, and Admin.',
  openGraph: {
    title: 'YP Auto Rental',
    description:
      'One App. Three Roles. Complete Car Rental Management for Customers, Staff, and Admin.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YP Auto Rental',
    description:
      'One App. Three Roles. Complete Car Rental Management for Customers, Staff, and Admin.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1F4B',
};

import { clerkConfigured } from '@/lib/rental-access';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const content = <AppProviders>{children}<GlobalDock /></AppProviders>;
  return (
    <html data-scroll-behavior="smooth" lang="en" className={cn(plusJakarta.variable, jetbrainsMono.variable, "font-sans", geist.variable)} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased" suppressHydrationWarning>
        {clerkConfigured() ? (
          <ClerkProvider signInUrl="/sign-in/" signUpUrl="/sign-up/">
            {content}
          </ClerkProvider>
        ) : content}
      </body>
    </html>
  );
}
