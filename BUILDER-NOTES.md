# Builder Agent Notes

## Build Status
- npm run build: PASS
- Pages built: `/` (landing), `/report/[ticker]` (risk report), `/login` (auth), `/dashboard` (watchlist), `/dashboard/import` (CSV import), `/settings` (account)
- Core feature working: YES (report page with parallel data fetching, risk score calculation, compliance check, all chart components, PDF export)

## Architecture
- Next.js 16 with App Router, TypeScript, Tailwind CSS v4
- Server-side data fetching on `/report/[ticker]` with parallel API calls
- Client components for charts (Recharts), PDF export (jsPDF + html2canvas), search autocomplete, dashboard interactivity
- Supabase for auth (email+password), watchlist CRUD, user preferences, API response cache
- All external API calls proxied through `/api/*` routes — no API keys exposed to client
- Middleware handles session refresh and route protection for `/dashboard` and `/settings`

## API Routes
- `/api/fmp/[...path]` — FMP proxy (profile, income statements, balance sheet, ratios, key metrics, stock list)
- `/api/twelvedata/[...path]` — Twelve Data proxy (price, time series, quote)
- `/api/sanctions` — OpenSanctions proxy (company + CEO sanctions search)
- `/api/countries` — REST Countries proxy (country flags)
- `/api/watchlist` — Watchlist CRUD (GET, POST)
- `/api/watchlist/[id]` — Watchlist entry DELETE

## Risk Scoring
- 6-ratio weighted algorithm: Current Ratio (15%), Debt-to-Equity (20%), Revenue Growth YoY (20%), Net Profit Margin (15%), Quick Ratio (15%), ROE (15%)
- Each ratio maps to 0-100 sub-score using industry-standard thresholds
- Overall score: Green/Low (70-100), Amber/Elevated (40-69), Red/High (0-39)
- Recommendation engine: Monitor / Watch / Qualify Backup / Reduce Exposure based on score + trend

## Deferred / Skipped
- Compare View (`/dashboard/compare`) — v2 per spec
- Team tier — v2 per spec
- Email alerts — v2 per spec
- Currency conversion (Frankfurter) — v2 per spec
- Historical risk score tracking — v2 per spec
- Supabase migration not auto-run — requires manual setup with provided schema

## Known Issues
- Supabase tables need to be created manually using the schema in IMPLEMENTATION-PLAN.md
- FMP/Twelve Data/OpenSanctions API keys need to be configured in `.env.local` for data to load
- Next.js 16 shows middleware deprecation warning (recommends "proxy" convention) — functionality works fine
- Company logo images use `<img>` instead of `next/image` for external URLs from FMP to avoid domain whitelisting issues

## API Status
- FMP: Proxy implemented, needs API key
- Twelve Data: Proxy implemented, needs API key
- OpenSanctions: Proxy implemented, needs API key (graceful fallback if unavailable)
- REST Countries: Proxy implemented, no auth needed
- Frankfurter: Not implemented (v2 feature)
