"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { getStorageItem, setStorageItem } from "@/lib/utils/storage";

interface TickerItem {
  symbol: string;
  name: string;
}

interface SearchInputProps {
  onSelect: (ticker: string) => void;
  placeholder?: string;
  size?: "sm" | "lg";
  autoFocus?: boolean;
}

const CACHE_KEY = "firmpulse_ticker_index";
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

export function SearchInput({
  onSelect,
  placeholder = "Search by ticker or company name (e.g., AAPL)",
  size = "lg",
  autoFocus = false,
}: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TickerItem[]>([]);
  const [tickers, setTickers] = useState<TickerItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadTickers() {
      // Check localStorage cache first
      const cached = getStorageItem<{ data: TickerItem[]; ts: number }>(CACHE_KEY);
      if (cached && Date.now() - cached.ts < CACHE_TTL) {
        setTickers(cached.data);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/fmp/stock/list");
        if (!res.ok) throw new Error("Failed to fetch tickers");
        const data: TickerItem[] = await res.json();
        // Filter to common US exchanges only
        const filtered = data
          .filter(
            (t) =>
              t.symbol &&
              t.name &&
              !t.symbol.includes(".")
          )
          .map((t) => ({ symbol: t.symbol, name: t.name }));

        setTickers(filtered);
        try {
          setStorageItem(CACHE_KEY, { data: filtered, ts: Date.now() });
        } catch {
          // localStorage full — non-critical
        }
      } catch {
        // Failed to load ticker index — user can still type manually
      } finally {
        setLoading(false);
      }
    }

    loadTickers();
  }, []);

  const filterTickers = useCallback(
    (q: string) => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      const upper = q.toUpperCase();
      const filtered = tickers
        .filter(
          (t) =>
            t.symbol.startsWith(upper) ||
            t.name.toUpperCase().includes(upper)
        )
        .slice(0, 8);
      setResults(filtered);
    },
    [tickers]
  );

  useEffect(() => {
    const timer = setTimeout(() => filterTickers(query), 150);
    return () => clearTimeout(timer);
  }, [query, filterTickers]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(ticker: string) {
    setQuery("");
    setIsOpen(false);
    onSelect(ticker);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex].symbol);
      } else if (query.trim()) {
        handleSelect(query.trim().toUpperCase());
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div className="relative w-full">
      <div className="relative">
        <svg
          className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary",
            size === "lg" ? "w-5 h-5" : "w-4 h-4"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen && results.length > 0}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-controls="search-listbox"
          aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
          aria-label="Search companies by ticker or name"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => query && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={loading ? "Loading ticker index..." : placeholder}
          autoFocus={autoFocus}
          className={cn(
            "w-full border border-border rounded-lg text-text-primary placeholder:text-text-secondary/50 bg-white",
            "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-fast shadow-sm",
            size === "lg" ? "pl-11 pr-4 py-3.5 text-base" : "pl-9 pr-3 py-2 text-sm"
          )}
        />
      </div>

      {isOpen && results.length > 0 && (
        <div
          ref={dropdownRef}
          id="search-listbox"
          role="listbox"
          aria-label="Search results"
          className="absolute z-50 top-full mt-1.5 w-full bg-white border border-border rounded-lg shadow-lg overflow-hidden animate-slide-up-sm"
        >
          {results.map((item, i) => (
            <button
              key={item.symbol}
              id={`search-option-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onClick={() => handleSelect(item.symbol)}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn(
                "w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors duration-fast",
                i === activeIndex ? "bg-surface" : "hover:bg-surface/60"
              )}
            >
              <span className="font-semibold text-primary text-sm w-16 shrink-0">
                {item.symbol}
              </span>
              <span className="text-sm text-text-secondary truncate">
                {item.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
