"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [tier, setTier] = useState("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?redirect=/settings");
        return;
      }

      setEmail(user.email || null);

      const { data: prefs } = await supabase
        .from("user_preferences")
        .select("tier")
        .eq("user_id", user.id)
        .single();

      setTier(prefs?.tier || "free");
      setLoading(false);
    }
    loadUser();
  }, [router]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-pulse text-text-secondary">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm">
          <a href="/" className="font-heading text-lg font-bold text-primary tracking-tight hover:text-primary-hover transition-colors duration-fast">FirmPulse</a>
          <span className="text-border">/</span>
          <a href="/dashboard" className="text-text-secondary hover:text-text-primary transition-colors duration-fast">Dashboard</a>
          <span className="text-border">/</span>
          <span className="text-text-primary font-medium">Settings</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-8 space-y-6 animate-slide-up">
        <h1 className="font-heading text-2xl font-bold text-text-primary tracking-tight">Account Settings</h1>

        <Card>
          <h2 className="font-heading text-base font-semibold text-text-primary mb-4">Profile</h2>
          <div>
            <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Email</p>
            <p className="text-sm font-medium text-text-primary">{email}</p>
          </div>
        </Card>

        <Card>
          <h2 className="font-heading text-base font-semibold text-text-primary mb-4">Subscription</h2>
          <div className="flex items-center gap-3">
            <Badge variant={tier === "free" ? "neutral" : "accent"}>
              {tier.charAt(0).toUpperCase() + tier.slice(1)} Tier
            </Badge>
            {tier === "free" && (
              <p className="text-sm text-text-secondary">
                Up to 3 companies, 2 PDF exports/month
              </p>
            )}
            {tier === "pro" && (
              <p className="text-sm text-text-secondary">
                Up to 20 companies, unlimited exports, CSV import
              </p>
            )}
          </div>
          {tier === "free" && (
            <div className="mt-4 pt-4 border-t border-border">
              <Button size="sm">Upgrade to Pro — $19/month</Button>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-heading text-base font-semibold text-text-primary mb-4">Account</h2>
          <Button variant="danger" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        </Card>
      </main>
    </div>
  );
}
