import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#F5F7FB] text-[#0F172A] antialiased" suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
