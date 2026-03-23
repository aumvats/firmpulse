# Optimizer Notes — FirmPulse

## Performance
- Images optimized: 0 (kept raw `<img>` for company logos due to onError fallback handling; domain whitelisted in next.config.ts for future conversion)
- Dynamic imports added: 3 (RevenueSparkline, StockChart, KeyMetricsCards — Recharts-heavy components loaded lazily)
- Server Components converted: 0 (landing page uses `"use client"` for SearchInput interactivity; report page server component already handles data fetching)
- Font optimization: ✅ (DM Sans + Inter via `next/font/google`, no CDN links)
- Remote image domains: Added `flagcdn.com` and `upload.wikimedia.org` to next.config.ts for country flag SVGs

## SEO
- Root metadata: ✅ (title, description, keywords, openGraph, twitter cards)
- Per-page titles: ✅ (layout.tsx wrappers for /login, /dashboard, /settings; generateMetadata for /report/[ticker])
- OG tags: ✅ (openGraph + twitter card metadata on root layout)
- Sitemap: ✅ (src/app/sitemap.ts — public routes)
- Robots: ✅ (src/app/robots.ts — allows /, disallows /api/, /dashboard/, /settings/)

## Accessibility
- Semantic HTML: ✅ (added `<main>` and `<nav aria-label>` to landing page)
- ARIA labels: ✅ (SearchInput: combobox role, listbox, aria-expanded, aria-activedescendant, aria-label)
- Keyboard nav: ✅ (SearchInput already had arrow key, enter, escape handling)
- Color contrast: ✅ (design system colors per spec: text-primary #0F172A on white/surface backgrounds)

## Error Handling
- Global error boundary: ✅ (src/app/error.tsx — "Something went wrong" with Try again button)
- 404 page: ✅ (src/app/not-found.tsx — branded 404 with homepage link)
- Loading UI: ✅ (src/app/loading.tsx — spinner for route transitions)
- API fallbacks: ✅ (pre-existing: Twelve Data and OpenSanctions degrade gracefully per QA report)

## Deployment Ready
- .env.example complete: ✅ (all 6 variables documented with descriptions and signup links in README)
- README exists: ✅ (project name, description, setup instructions, env vars, spec link)
- Build passes: ✅

## Security Hardening
- Added path allowlists to FMP proxy route (profile, income-statement, balance-sheet-statement, ratios, key-metrics, stock/list only)
- Added path allowlist to Twelve Data proxy route (price, time_series, quote only)
- Fixed open redirect vulnerability in login page — redirect param now validated to start with `/` and not `//`

## Code Cleanup
- Removed unused `balanceSheet` and `ratios` props from ReportContent interface
- Removed unused `onRefresh` prop from WatchlistGrid interface
- Removed unused type imports (FMPBalanceSheet, FMPRatios from ReportContent)
- Removed 11 stale "QA: fixed" comments across fmp.ts, cache.ts, sanctions.ts, watchlist/route.ts
- Removed inaccurate comment about REST Countries API response format in countries/route.ts
- Fixed dead CSS class `text-primary-hover/0` on CTA paragraph (was making text invisible)
- Code simplifier, comment analyzer, and code reviewer agents ran full passes

## Build Output
- Total pages: 13 (5 static, 8 dynamic/API)
- Build time: ~4 seconds
- Any warnings: middleware deprecation notice (recommends "proxy" convention — functional, no action needed)
