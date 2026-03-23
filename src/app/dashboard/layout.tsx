import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Supplier Watchlist | FirmPulse",
  description: "Monitor your tracked suppliers with risk scores, recommendations, and compliance status.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
