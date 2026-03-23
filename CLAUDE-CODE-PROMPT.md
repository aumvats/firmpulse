# Build Constraints — FirmPulse

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (auth + database for watchlists, preferences, API response cache)
- jsPDF or equivalent lightweight library for PDF generation (client-side)

## Design System

```
Colors:
  primary:       #0F766E
  bg:            #FFFFFF
  surface:       #F8FAFC
  border:        #E2E8F0
  text-primary:  #0F172A
  text-secondary:#64748B
  accent:        #0F766E
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  DM Sans
  body-font:     Inter
  h1: 28px/1.75rem, weight 700
  h2: 22px/1.375rem, weight 600
  h3: 18px/1.125rem, weight 600
  body: 15px/0.9375rem, line-height 1.6

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: light
```

## API Integrations

### Financial Modeling Prep
- Base URL: `https://financialmodelingprep.com/api/v3`
- Auth: API Key via query parameter `?apikey={FMP_API_KEY}`
- Key endpoints: `/profile/{ticker}`, `/income-statement/{ticker}`, `/balance-sheet-statement/{ticker}`, `/ratios/{ticker}`, `/key-metrics/{ticker}`
- Environment variable: `FMP_API_KEY`

### Twelve Data
- Base URL: `https://api.twelvedata.com`
- Auth: API Key via query parameter `?apikey={TWELVEDATA_API_KEY}`
- Key endpoints: `/price?symbol={ticker}`, `/time_series?symbol={ticker}&interval=1day&outputsize=90`, `/quote?symbol={ticker}`
- Environment variable: `TWELVEDATA_API_KEY`

### REST Countries
- Base URL: `https://restcountries.com/v3.1`
- Auth: None
- Key endpoint: `/alpha/{countryCode}`

### Frankfurter
- Base URL: `https://api.frankfurter.app`
- Auth: None
- Key endpoint: `/latest?from=USD&to={currency}`

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- All external API calls MUST be proxied through Next.js API routes — never expose FMP_API_KEY or TWELVEDATA_API_KEY to the client
- After every fetch() call, check `res.ok` BEFORE calling `res.json()`. If not OK, read `res.status` and `res.statusText` for the error. Some APIs return 200 with error payloads — check for error fields after parsing.
- Never leave a catch block empty. Every catch must log, re-throw, or handle with a comment explaining why swallowing is safe.
- Isolate localStorage.setItem() in its own inner try/catch, separate from fetch/computation try blocks.
- Auth must be email + password only via Supabase signInWithPassword and signUp. No OAuth, no magic links, no third-party sign-in.

## v1 Scope Boundary
- Single company health report page (`/report/:ticker`) with health score badge, revenue sparkline, ratio gauge cards, and 90-day stock chart
- Health score algorithm: weighted average of 6 ratios (current ratio 15%, debt-to-equity 20%, revenue growth YoY 20%, net margin 15%, quick ratio 15%, ROE 15%) with Green/Amber/Red thresholds
- Ticker search with company name autocomplete (pre-loaded list of S&P 500 + common tickers)
- Watchlist dashboard with grid view (up to 3 companies free, 20 for Pro)
- PDF export of single-company brief (one-page summary)
- Email + password authentication via Supabase
- Server-side API proxying for FMP and Twelve Data
- Response caching in Supabase with TTL-based invalidation
- Free tier + Pro tier ($19/month)
- Mobile-responsive layout
- Shareable report URLs (public, no auth required to view)
