# FirmPulse — Implementation Plan

## Tech Stack
- Framework: Next.js 15 (App Router, TypeScript)
- Styling: Tailwind CSS v3 + tailwind-merge + clsx
- Database/Auth: Supabase (email+password auth, Postgres for cache + watchlist)
- Charts: Recharts (lightweight, SSR-safe)
- PDF: jsPDF + html2canvas (client-side only)
- CSV: Papa Parse
- Deployment: Vercel

## Project Setup
- Package manager: npm
- Key dependencies: `@supabase/supabase-js@^2`, `@supabase/ssr@^0.6`, `recharts@^2`, `jspdf@^2`, `html2canvas@^1`, `papaparse@^5`, `@types/papaparse`, `next@15`, `react@^19`, `tailwind-merge`, `clsx`, `date-fns`
- Google Fonts: `DM Sans` (headings), `Inter` (body) — load via `next/font/google`

## Environment Variables (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FMP_API_KEY=
TWELVE_DATA_API_KEY=
OPENSANCTIONS_API_KEY=
```
Client-safe: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
Server-only: All others (never exposed to client — all external API calls go through `/api/*`)

## Tailwind Config (exact tokens)
```js
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      primary: '#0F766E',
      surface: '#F8FAFC',
      border: '#E2E8F0',
      'text-primary': '#0F172A',
      'text-secondary': '#64748B',
      accent: '#0EA5E9',
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
    },
    fontFamily: {
      heading: ['DM Sans', 'sans-serif'],
      body: ['Inter', 'sans-serif'],
    },
    borderRadius: { sm: '4px', md: '8px', lg: '12px', full: '9999px' },
    transitionDuration: { fast: '120ms', normal: '200ms', slow: '350ms' },
  }
}
```

## File Structure
```
src/
├── app/
│   ├── layout.tsx                   # Root layout (fonts, Supabase session provider)
│   ├── page.tsx                     # Landing page with hero search
│   ├── login/page.tsx               # Email+password auth
│   ├── report/[ticker]/page.tsx     # Public risk report (SSR + client charts)
│   ├── dashboard/
│   │   ├── page.tsx                 # Watchlist grid (protected)
│   │   └── import/page.tsx          # CSV import (Pro, protected)
│   ├── settings/page.tsx            # Account settings (protected)
│   └── api/
│       ├── fmp/[...path]/route.ts   # FMP proxy
│       ├── twelvedata/[...path]/route.ts  # Twelve Data proxy
│       ├── sanctions/route.ts       # OpenSanctions proxy
│       ├── countries/route.ts       # REST Countries proxy
│       └── watchlist/
│           ├── route.ts             # GET/POST watchlist entries
│           └── [id]/route.ts        # DELETE watchlist entry
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Badge.tsx                # Risk score badge (Green/Amber/Red)
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Skeleton.tsx
│   │   └── Spinner.tsx
│   └── features/
│       ├── SearchInput.tsx          # Ticker autocomplete with debounce
│       ├── CompanyHeader.tsx        # Logo, name, sector, country flag, stock price
│       ├── RiskScoreBadge.tsx       # Color-coded score + recommendation text
│       ├── ComplianceBadge.tsx      # Sanctions/PEP status badge
│       ├── RatioGaugeCard.tsx       # Single ratio with gauge + threshold band
│       ├── RatioGaugeGrid.tsx       # 6-ratio grid
│       ├── RevenueSparkline.tsx     # 8-quarter revenue sparkline (Recharts)
│       ├── StockChart.tsx           # 90-day stock price chart (Recharts)
│       ├── KeyMetricsCards.tsx      # PE ratio, working capital, revenue/share
│       ├── WatchlistGrid.tsx        # Dashboard table with all columns
│       ├── WatchlistRow.tsx         # Single row with expandable detail
│       ├── CSVImportModal.tsx       # File picker, validation preview, import confirm
│       ├── PDFExportButton.tsx      # Triggers jsPDF generation
│       └── UpgradePrompt.tsx        # Tier gate overlay/banner
├── lib/
│   ├── api/
│   │   ├── fmp.ts                   # Typed wrappers: getProfile, getIncomeStatement, etc.
│   │   ├── twelvedata.ts            # getStockPrice, getTimeSeries, getQuote
│   │   ├── sanctions.ts             # searchCompany, searchPerson
│   │   └── cache.ts                 # Supabase cache read/write with TTL
│   ├── scoring/
│   │   ├── riskScore.ts             # Supplier Risk Score algorithm
│   │   ├── thresholds.ts            # Industry-standard ratio threshold bands
│   │   └── recommendation.ts       # Score + trend → recommendation text
│   ├── pdf/
│   │   └── generateBrief.ts         # jsPDF one-page risk brief
│   ├── csv/
│   │   └── parseSupplierCSV.ts      # Papa Parse + ticker validation
│   ├── supabase/
│   │   ├── client.ts                # Browser client
│   │   ├── server.ts                # Server client (service role for API routes)
│   │   └── middleware.ts            # Session refresh middleware
│   └── utils/
│       ├── formatters.ts            # formatCurrency, formatPercent, formatLargeNumber
│       └── storage.ts               # localStorage wrappers with try/catch
├── middleware.ts                    # Supabase auth session refresh + route protection
└── types/
    ├── fmp.ts                       # FMP response types
    ├── twelvedata.ts
    ├── sanctions.ts
    └── report.ts                    # RiskReport, WatchlistEntry, RiskScore types
```

## Pages & Routes (build priority order)

1. **`/` Landing** — Hero with `SearchInput`, tagline, 3 persona value props. No auth. CTA: search input → redirect to `/report/{ticker}`. Show example tickers (AAPL, TSLA, MSFT).
2. **`/report/[ticker]`** — Public SSR page. Fetches FMP + Twelve Data + OpenSanctions in parallel. Calculates risk score server-side. Passes data to client chart components. Sticky banner: "Track on watchlist — sign up free."
3. **`/login`** — Supabase Auth UI or custom form. Email + password sign in / sign up. Redirect to `/dashboard` on success.
4. **`/dashboard`** — Protected. Loads watchlist from Supabase. `WatchlistGrid` with expandable rows. Toolbar: search input, "Import Suppliers" button (Pro only), "Refresh All" button.
5. **`/dashboard/import`** — Protected, Pro-gated. `CSVImportModal` full-page version. Upload → parse → validate → preview → confirm → staggered fetch.
6. **`/settings`** — Protected. Email display, preferred currency (v2 deferred), account tier display, sign out.

## Components Inventory

**SearchInput** (`components/features/SearchInput.tsx`)
- Props: `onSelect: (ticker: string) => void`, `placeholder?: string`
- Data: full ticker index from `/api/fmp/stock/list` (fetch on mount, cache to localStorage for 7 days)
- Interaction: debounced filter (150ms), keyboard nav (↑↓ Enter), shows company name + ticker in dropdown

**CompanyHeader** (`components/features/CompanyHeader.tsx`)
- Props: `profile: FMPProfile`, `quote: TwelveDataQuote | null`, `countryFlag?: string`
- Shows: logo, name, sector/industry chips, country flag (from REST Countries via `/api/countries`), market cap, CEO, current stock price (if quote available)

**RiskScoreBadge** (`components/features/RiskScoreBadge.tsx`)
- Props: `score: number`, `recommendation: string`, `trend: 'improving' | 'stable' | 'declining'`
- Renders: large colored circle with score number, color = success/warning/error, recommendation text below, trend arrow icon

**RatioGaugeCard** (`components/features/RatioGaugeCard.tsx`)
- Props: `label: string`, `value: number`, `unit: string`, `threshold: ThresholdBand`, `status: 'healthy' | 'warning' | 'critical'`
- Renders: ratio value, thin horizontal gauge bar, threshold band label ("Healthy: > 1.5x"), status color border

**WatchlistGrid** (`components/features/WatchlistGrid.tsx`)
- Props: `entries: WatchlistEntry[]`, `onRefresh: () => void`, `onExportPDF: (ticker: string) => void`
- Columns: Company (logo+name), Risk Score badge, Recommendation tag, Score Delta (with arrow), Revenue Trend sparkline (mini), Stock Delta %, Compliance badge, Last Updated, Actions
- Click row → expand `WatchlistRow` inline detail

**CSVImportModal** (`components/features/CSVImportModal.tsx`)
- Props: `onImport: (tickers: string[]) => void`, `currentCount: number`, `limit: number`
- Interaction: drag-and-drop or file picker → Papa Parse → validate against cached ticker index → show preview modal ("13 valid, 2 not found") → confirm button → calls `onImport`

**PDFExportButton** (`components/features/PDFExportButton.tsx`)
- Props: `ticker: string`, `report: RiskReport`
- Client-only (`'use client'`). On click: capture relevant DOM sections with html2canvas → jsPDF layout → trigger download. Shows loading state during generation.

## API Integration Plan

### FMP Proxy (`/api/fmp/[...path]/route.ts`)
- Appends `?apikey=${FMP_API_KEY}` to every proxied request
- Endpoints used:
  - `GET /profile/{ticker}` → company header data, sector
  - `GET /income-statement/{ticker}?period=quarter&limit=8` → revenue trend
  - `GET /balance-sheet-statement/{ticker}?period=quarter&limit=4` → debt/equity
  - `GET /ratios/{ticker}?limit=4` → 6 health ratios
  - `GET /key-metrics/{ticker}?limit=4` → PE, working capital
  - `GET /stock/list` → full ticker index (cached 7 days)
- Cache TTL: profile=7d, financials=24h, ratios=24h, stock/list=7d
- 404/empty response: throw `TickerNotFoundError` → show "Company not found" UI

### Twelve Data Proxy (`/api/twelvedata/[...path]/route.ts`)
- Appends `&apikey=${TWELVE_DATA_API_KEY}`
- Endpoints:
  - `GET /price?symbol={ticker}` → current price (cache 1h market hours, 12h off-hours)
  - `GET /time_series?symbol={ticker}&interval=1day&outputsize=90` → stock chart (cache 6h)
  - `GET /quote?symbol={ticker}` → day change %, 52w high/low, volume (cache 1h)
- Rate limit: stagger bulk requests in dashboard refresh queue (max 8/min server-side)

### OpenSanctions Proxy (`/api/sanctions/route.ts`)
- Header: `Authorization: ApiKey ${OPENSANCTIONS_API_KEY}`
- `GET /search/default?q={companyName}&schema=Company` → company sanctions check
- `GET /search/default?q={ceoName}&schema=Person` → PEP/CEO check
- Cache 7 days per company name. If rate-limited (429): return `{ status: 'unavailable' }`

### REST Countries (`/api/countries/route.ts`)
- `GET https://restcountries.com/v3.1/alpha/{countryCode}` → flag SVG URL, currency
- Cache indefinitely (30 days). Fail silently — show plain text country name.

## Data Flow

**Report page data flow:**
1. `page.tsx` (server): parallel fetch via `lib/api/fmp.ts` + `lib/api/twelvedata.ts` + `lib/api/sanctions.ts`
2. Each API client checks Supabase cache first via `lib/api/cache.ts`
3. Cache miss → fetch from proxy → store in Supabase `api_cache` table → return
4. `lib/scoring/riskScore.ts` runs on server from ratios data → returns `RiskScore`
5. `lib/scoring/recommendation.ts` produces recommendation string
6. All data passed as props to client components (`'use client'` only for charts/PDF)

**Watchlist data flow:**
- Stored in Supabase `watchlist` table: `id, user_id, ticker, added_at, notes`
- Dashboard loads via `/api/watchlist` route (uses Supabase server client with session)
- Refresh: re-fetches API data respecting cache TTLs
- Score delta: compare current score vs `prev_score` column in watchlist table

**PDF generation:** Client-only. `generateBrief.ts` uses `html2canvas` to capture the `#report-printable` div, creates a PDF with jsPDF, triggers browser download. Never sent to server.

**Full ticker index:** Fetched server-side from FMP `/stock/list`, stored in Supabase `ticker_index` table (columns: `ticker`, `name`). `SearchInput` component fetches from `/api/fmp/stock/list` which serves from Supabase cache. localStorage backup copy for < 200ms autocomplete.

## Supabase Schema

```sql
-- api_cache: TTL-based response cache
create table api_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,  -- e.g. "fmp:profile:AAPL"
  response_json jsonb not null,
  cached_at timestamptz default now(),
  ttl_hours int not null
);

-- ticker_index: full US-listed company list
create table ticker_index (
  ticker text primary key,
  name text not null,
  updated_at timestamptz default now()
);

-- watchlist: user's tracked companies
create table watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  ticker text not null,
  added_at timestamptz default now(),
  notes text,
  prev_score int,
  last_score int,
  last_refreshed_at timestamptz,
  unique(user_id, ticker)
);

-- user_preferences: per-user settings
create table user_preferences (
  user_id uuid primary key references auth.users,
  preferred_currency text default 'USD',
  tier text default 'free',  -- 'free' | 'pro'
  pdf_exports_this_month int default 0,
  pdf_exports_reset_at timestamptz default now()
);
```
RLS: watchlist and user_preferences rows readable/writable only by `auth.uid() = user_id`.

## Risk Score Algorithm (`lib/scoring/riskScore.ts`)

```typescript
// Weights sum to 1.0
const WEIGHTS = {
  currentRatio: 0.15,    debtToEquity: 0.20,
  revenueGrowthYoY: 0.20, netProfitMargin: 0.15,
  quickRatio: 0.15,      returnOnEquity: 0.15,
};

// Industry-standard thresholds → 0-100 sub-score
// currentRatio: >=2.0→100, 1.5→80, 1.0→50, <0.5→0
// debtToEquity: <=0.5→100, 1.0→80, 1.5→60, >3.0→0
// revenueGrowthYoY: >=15%→100, 5%→75, 0%→50, -10%→25, <-20%→0
// netProfitMargin: >=15%→100, 5%→70, 0%→40, <-5%→0
// quickRatio: >=1.5→100, 1.0→70, 0.5→40, <0.3→0
// returnOnEquity: >=20%→100, 10%→75, 0%→40, <-10%→0

// Score bands: 70-100=Green/Low, 40-69=Amber/Elevated, 0-39=Red/High
```

## Build Order

1. `npx create-next-app@latest firepulse --typescript --tailwind --app --no-src-dir` → rename to `src/`
2. Install deps: `npm install @supabase/supabase-js @supabase/ssr recharts jspdf html2canvas papaparse @types/papaparse date-fns tailwind-merge clsx`
3. Configure Tailwind with exact design tokens (colors, fonts, radii, transitions)
4. Set up Google Fonts in `app/layout.tsx` (DM Sans + Inter via `next/font/google`)
5. Set up Supabase: create project, run schema SQL, configure RLS, add env vars
6. Build Supabase client/server helpers (`lib/supabase/`)
7. Build `middleware.ts` for session refresh + route protection (`/dashboard`, `/settings`)
8. Build shared UI components: `Button`, `Badge`, `Card`, `Input`, `Modal`, `Skeleton`
9. Build `lib/api/cache.ts` (Supabase TTL cache read/write)
10. Build API proxy routes: `/api/fmp/[...path]`, `/api/twelvedata/[...path]`, `/api/sanctions`, `/api/countries`
11. Build typed API client libs: `lib/api/fmp.ts`, `lib/api/twelvedata.ts`, `lib/api/sanctions.ts`
12. Build scoring engine: `lib/scoring/riskScore.ts`, `lib/scoring/thresholds.ts`, `lib/scoring/recommendation.ts`
13. Build `SearchInput` with ticker autocomplete (fetch `/api/fmp/stock/list`, localStorage cache)
14. Build `CompanyHeader` component
15. Build `RiskScoreBadge` + `ComplianceBadge` components
16. Build `RatioGaugeCard` + `RatioGaugeGrid`
17. Build `RevenueSparkline` (Recharts LineChart, 8 quarters)
18. Build `StockChart` (Recharts AreaChart, 90-day daily)
19. Build `KeyMetricsCards`
20. Build `/report/[ticker]/page.tsx` — wire all components, parallel server fetches, error boundaries for partial data
21. Build landing page `/` — hero search, persona value props, example tickers
22. Build `/login` — Supabase email+password form, redirect to dashboard
23. Build `/api/watchlist` CRUD routes
24. Build `WatchlistRow` + `WatchlistGrid`
25. Build `/dashboard/page.tsx` — protected, load watchlist, render grid
26. Build `CSVImportModal` + Papa Parse integration + ticker validation
27. Build `/dashboard/import/page.tsx` — Pro tier gate, wire CSVImportModal
28. Build `lib/pdf/generateBrief.ts` + `PDFExportButton`
29. Build `UpgradePrompt` for tier gates (free PDF limit, watchlist limit)
30. Build `/settings/page.tsx` — account info, sign out, tier display
31. Wire staggered bulk-fetch queue for CSV import (server-side, respects 8/min Twelve Data limit)
32. Add `next/image` for company logos (allow `financialmodelingprep.com` in `next.config.ts`)
33. Final: mobile responsiveness pass, error boundary wrap on report page, `npm run build` verify

## Known Risks

- **FMP free tier (250 req/day):** At 5 calls per new ticker, supports ~50 new lookups/day. CSV import of 10 companies = 50 calls — eats the daily budget. Mitigated by aggressive caching. Flag in UI: "Rate limit reached — data will load overnight."
- **Twelve Data 8 req/min throttle:** Bulk dashboard refresh for 20 companies (2 calls each = 40 calls) takes 5 minutes. Implement server-side queue with `setTimeout` staggering. Show per-row loading state.
- **OpenSanctions API free tier:** Verify current endpoint and response schema at `https://api.opensanctions.org` — API may have changed since spec was written. Fallback: render report without compliance data.
- **jsPDF + html2canvas SSR:** Must be imported with `dynamic(() => import(...), { ssr: false })` or inside `useEffect`. Mark `PDFExportButton` as `'use client'` and lazy-load.
- **Company logos from FMP:** Some tickers return empty/broken logo URLs. Add `onError` fallback to show company initials avatar.
- **Next.js 15 + React 19:** Some Recharts versions may have peer dep warnings. Use `--legacy-peer-deps` if needed or pin Recharts to a compatible version.
- **Supabase RLS on api_cache:** Cache is shared across users (same ticker = same cached response). Cache table should be service-role-write only, not user-writable. Use `SUPABASE_SERVICE_ROLE_KEY` in all `/api/*` routes.

## Plugin Usage Notes

- **Builder: Use `/feature-dev`** for: `/report/[ticker]/page.tsx` (complex parallel data fetching + score calculation), `/dashboard/page.tsx` (watchlist grid with staggered refresh queue), `lib/api/cache.ts` + proxy routes (multi-step API middleware)
- **Builder: Use `/frontend-design`** with light-first aesthetic, teal primary (#0F766E), data-dense professional business tool feel — for: `RatioGaugeCard`, `WatchlistGrid`, `CompanyHeader`, landing page hero
- **QA: Run `silent-failure-hunter`** on: `lib/api/fmp.ts`, `lib/api/sanctions.ts`, `/api/fmp/[...path]/route.ts`, `lib/pdf/generateBrief.ts`
- **QA: Run `code-reviewer`** on: `lib/scoring/riskScore.ts`, `middleware.ts`, `/api/watchlist/route.ts`
- **Designer: Aesthetic direction** is light-first, professional corporate tool, data-dense but clean. Primary teal (#0F766E) for brand elements and headers. Accent sky (#0EA5E9) for interactive elements. Risk badges must be visually prominent (large colored circles for score, not subtle chips). Avoid dark backgrounds, excessive animations, or decorative gradients.
