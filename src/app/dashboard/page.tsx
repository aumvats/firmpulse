"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SearchInput } from "@/components/features/SearchInput";
import { WatchlistGrid } from "@/components/features/WatchlistGrid";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SkeletonRow } from "@/components/ui/Skeleton";
import type { WatchlistEntry } from "@/types/report";

export default function DashboardPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tier, setTier] = useState<string>("free");
  const [refreshing, setRefreshing] = useState(false);

  const loadWatchlist = useCallback(async () => {
    try {
      const res = await fetch("/api/watchlist");
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login?redirect=/dashboard");
          return;
        }
        throw new Error("Failed to load watchlist");
      }
      const data: WatchlistEntry[] = await res.json();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load watchlist");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadWatchlist();

    // Get user tier
    async function getTier() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("user_preferences")
          .select("tier")
          .eq("user_id", user.id)
          .single();
        if (data?.tier) setTier(data.tier);
      }
    }
    getTier();
  }, [loadWatchlist]);

  async function handleAddTicker(ticker: string) {
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to add company");
        return;
      }

      await loadWatchlist();
    } catch {
      alert("Failed to add company to watchlist");
    }
  }

  async function handleRemove(id: string) {
    try {
      const res = await fetch(`/api/watchlist/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove");
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch {
      alert("Failed to remove company from watchlist");
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadWatchlist();
    setRefreshing(false);
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const watchlistLimit = tier === "pro" ? 20 : tier === "team" ? 50 : 3;

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <a href="/" className="font-heading text-lg font-bold text-primary shrink-0 tracking-tight hover:text-primary-hover transition-colors duration-fast">
            FirmPulse
          </a>
          <div className="flex-1 max-w-md">
            <SearchInput
              size="sm"
              onSelect={handleAddTicker}
              placeholder="Add company to watchlist..."
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {tier === "pro" && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => router.push("/dashboard/import")}
              >
                Import CSV
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={handleRefresh} loading={refreshing}>
              Refresh All
            </Button>
            <a href="/settings">
              <Button size="sm" variant="ghost">Settings</Button>
            </a>
            <Button size="sm" variant="ghost" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-slide-up">
          <div>
            <h1 className="font-heading text-2xl font-bold text-text-primary tracking-tight">
              Supplier Watchlist
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              {entries.length} / {watchlistLimit} companies tracked
              <span className="inline-flex items-center ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-surface border border-border">
                {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </span>
            </p>
          </div>
        </div>

        {error && (
          <Card className="mb-6 bg-error/5 border-error/20 animate-slide-up-sm">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-error shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <p className="text-sm text-error flex-1">{error}</p>
              <Button size="sm" variant="secondary" onClick={() => { setError(null); loadWatchlist(); }}>
                Retry
              </Button>
            </div>
          </Card>
        )}

        {loading ? (
          <Card padding="sm" className="animate-fade-in">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </Card>
        ) : (
          <Card padding="sm" className="skeleton-fade">
            <WatchlistGrid
              entries={entries}
              onRemove={handleRemove}
              onExportPDF={(ticker) => router.push(`/report/${ticker}`)}
              onViewReport={(ticker) => router.push(`/report/${ticker}`)}
            />
          </Card>
        )}

        {/* Upgrade prompt for free tier */}
        {tier === "free" && entries.length >= 3 && (
          <div className="mt-6 p-5 bg-accent/5 border border-accent/20 rounded-lg text-center animate-slide-up">
            <p className="text-sm text-text-secondary mb-2">
              You&apos;ve reached the free tier limit of 3 companies.
            </p>
            <p className="text-sm font-semibold text-text-primary">
              Upgrade to Pro ($19/month) for up to 20 companies, CSV import, and unlimited PDF exports.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
