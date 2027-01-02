import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import GATracker from "@/components/ga-tracker";
import { Suspense } from "react";
import { GA_MEASUREMENT_ID } from "@/config/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NomadLife",
  description: "The Best Platform for Digital Nomads",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Count visits only on the live site, so Vercel previews don't add test traffic.
  const gaMeasurementId = process.env.VERCEL_ENV === "production" ? GA_MEASUREMENT_ID : undefined;
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Google Analytics (GA4) - loaded only when a Measurement ID is provided */}
        {gaMeasurementId ? (
  <>
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
      strategy="afterInteractive"
    />
    <Script id="ga-init" strategy="afterInteractive">
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gaMeasurementId}', { page_path: window.location.pathname });
      `}
    </Script>
    <Suspense fallback={null}><GATracker measurementId={gaMeasurementId} /></Suspense>
  </>
) : null}
        {children}
      </body>
    </html>
  );
}
