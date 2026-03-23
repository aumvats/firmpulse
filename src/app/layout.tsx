import type { Metadata } from "next";
import { DM_Sans, Inter } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "FirmPulse — Supplier Risk Intelligence",
  description:
    "Enter a stock ticker — get a risk-scored supplier assessment with actionable recommendations, peer benchmarks, compliance screening, and an exportable PDF brief in under 10 seconds.",
  keywords: [
    "supplier risk",
    "vendor risk assessment",
    "supplier financial health",
    "procurement intelligence",
    "company risk score",
    "sanctions screening",
    "supply chain risk",
  ],
  openGraph: {
    title: "FirmPulse — Supplier Risk Intelligence",
    description:
      "Supplier risk intelligence for business teams. Enter a stock ticker — get a risk-scored assessment with actionable recommendations.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FirmPulse — Supplier Risk Intelligence",
    description:
      "Supplier risk intelligence for business teams. Enter a stock ticker — get a risk-scored assessment with actionable recommendations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
