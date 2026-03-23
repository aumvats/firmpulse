import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Settings | FirmPulse",
  description: "Manage your FirmPulse account, subscription, and preferences.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
