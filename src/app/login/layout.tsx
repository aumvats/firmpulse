import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | FirmPulse",
  description: "Sign in or create a FirmPulse account to track suppliers and export risk briefs.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
