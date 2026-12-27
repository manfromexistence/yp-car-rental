import React from "react"
import type { Metadata } from 'next'
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = localFont({
  src: '../fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'YP Auto Rental — Miami Car Rentals',
  description: 'Studio-maintained cars, built for Miami roads — book in 60 seconds and drive away.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className={`${inter.variable} font-sans antialiased`}>
      {children}
      <Analytics />
    </div>
  )
}
