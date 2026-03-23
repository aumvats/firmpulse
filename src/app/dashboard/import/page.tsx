"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CSVImportModal } from "@/components/features/CSVImportModal";
import { Button } from "@/components/ui/Button";
import { UpgradePrompt } from "@/components/features/UpgradePrompt";

export default function ImportPage() {
  const router = useRouter();
  const [tier, setTier] = useState<string | null>(null);
  const [currentCount, setCurrentCount] = useState(0);
  const [showModal, setShowModal] = useState(true);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ added: number } | null>(null);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?redirect=/dashboard/import");
        return;
      }

      // Get tier
      const { data: prefs } = await supabase
        .from("user_preferences")
        .select("tier")
        .eq("user_id", user.id)
        .single();
      setTier(prefs?.tier || "free");

      // Get current watchlist count
      const res = await fetch("/api/watchlist");
      if (res.ok) {
        const entries = await res.json();
        setCurrentCount(Array.isArray(entries) ? entries.length : 0);
      }
    }
    loadData();
  }, [router]);

  async function handleImport(tickers: string[]) {
    setImporting(true);
    let added = 0;

    for (const ticker of tickers) {
      try {
        const res = await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticker }),
        });
        if (res.ok) added++;
      } catch {
        // Skip failed imports
      }
    }

    setImporting(false);
    setResult({ added });
  }

  if (tier === null) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-pulse text-text-secondary">Loading...</div>
      </div>
    );
  }

  if (tier === "free") {
    return (
      <div className="min-h-screen bg-surface">
        <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm">
            <a href="/" className="font-heading text-lg font-bold text-primary tracking-tight hover:text-primary-hover transition-colors duration-fast">FirmPulse</a>
            <span className="text-border">/</span>
            <a href="/dashboard" className="text-text-secondary hover:text-text-primary transition-colors duration-fast">Dashboard</a>
          </div>
        </header>
        <main className="max-w-lg mx-auto px-4 sm:px-6 py-16 animate-slide-up">
          <UpgradePrompt
            message="CSV import is a Pro feature. Upgrade to import your entire supplier list at once."
            feature="CSV supplier import"
          />
        </main>
      </div>
    );
  }

  const limit = tier === "pro" ? 20 : 50;

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm">
          <a href="/" className="font-heading text-lg font-bold text-primary tracking-tight hover:text-primary-hover transition-colors duration-fast">FirmPulse</a>
          <span className="text-border">/</span>
          <a href="/dashboard" className="text-text-secondary hover:text-text-primary transition-colors duration-fast">Dashboard</a>
          <span className="text-border">/</span>
          <span className="text-text-primary font-medium">Import</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        {result ? (
          <div className="text-center animate-slide-up">
            <div className="w-16 h-16 mx-auto rounded-full bg-success/10 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-heading text-xl font-bold text-text-primary mb-2 tracking-tight">
              Import Complete
            </h2>
            <p className="text-text-secondary mb-6">
              {result.added} suppliers added to your watchlist.
            </p>
            <Button onClick={() => router.push("/dashboard")}>
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <>
            {importing && (
              <div className="text-center animate-fade-in">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-text-secondary">Importing suppliers...</p>
              </div>
            )}
            <CSVImportModal
              open={showModal && !importing}
              onClose={() => {
                setShowModal(false);
                router.push("/dashboard");
              }}
              onImport={handleImport}
              currentCount={currentCount}
              limit={limit}
            />
          </>
        )}
      </main>
    </div>
  );
}
