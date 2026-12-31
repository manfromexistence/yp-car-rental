import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E51D9",
};

export const metadata: Metadata = {
  title: "YP Auto Rental — Unified Mobile App",
  description:
    "YP Auto Rental mobile experience for customers, staff, and admins — search, book, inspect, and manage Miami fleet rentals.",
  openGraph: {
    title: "YP Auto Rental — Unified Mobile App",
    description:
      "Search, book, inspect, and manage Miami fleet rentals in one unified Customer, Staff, and Admin app.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-foreground antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
