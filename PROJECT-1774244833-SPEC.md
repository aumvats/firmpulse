# FirmPulse — Product Specification

> Supplier risk intelligence for business teams. Enter a stock ticker — get a risk-scored supplier assessment with actionable recommendations, peer benchmarks, compliance screening, and an exportable PDF brief in under 10 seconds.

---

## Section 1 — Product Overview

FirmPulse is a supplier risk intelligence tool that turns stock tickers into actionable risk assessments for business teams. Procurement managers monitoring supplier stability, B2B sales teams qualifying prospects, and consultants preparing client briefings enter a company ticker and get a color-coded Supplier Risk Score (Green / Amber / Red) with a plain-language recommendation — "Low Risk: Monitor routinely," "Elevated Risk: Qualify a backup supplier," or "High Risk: Reduce exposure immediately." The score is backed by real financial data (revenue trends, debt levels, profitability margins) plus a compliance screening against international sanctions lists — signals that generic investor tools like Simply Wall St, GuruFocus, and Yahoo Finance do not surface together.

The key differentiators from investor-focused alternatives:

1. **Actionable risk recommendations** — not just a score, but a procurement-specific recommendation (Monitor / Watch / Qualify Backup / Reduce Exposure) that maps directly to vendor management workflows. Simply Wall St gives a "snowflake" score; GuruFocus gives a "financial strength" number. Neither tells a procurement manager what to *do*.
2. **Compliance screening** — automated sanctions and politically exposed persons (PEP) screening via OpenSanctions, surfacing regulatory risk that financial ratio tools completely ignore. No investor tool screens companies against sanctions databases because investors don't need to — procurement teams do.
3. **Bulk supplier import** — upload a CSV of supplier tickers to assess an entire supply base at once, a workflow that investor tools have no reason to support.
4. **Industry peer context** — every ratio is shown against industry-standard thresholds, answering "is this debt level normal for this sector?" not just "what is the debt level?"

**Positioning vs. FolioLens:** Both products use Financial Modeling Prep and Twelve Data as data sources. FolioLens is portfolio-level exposure analysis for investors. FirmPulse is individual-company risk assessment for procurement and operations teams. Different buyers, different workflows, different interfaces. Each project uses its own API keys; there is no shared budget constraint.

---

## Section 2 — Target Personas

### Persona 1 (Primary): Procurement Manager at a Mid-Size Manufacturer

- **Role:** Supply chain / procurement lead at a company with 100–500 employees sourcing from publicly traded suppliers
- **Core pain:** "I have no idea if our top supplier is about to go bankrupt until our parts stop showing up. I need to check 10–15 suppliers quarterly, and right now I'm Googling each one and reading 10-K filings I barely understand."
- **Current tools:** Does it manually (Yahoo Finance + Google), or not at all. Pays $500–2K/year on supply chain tools (SAP Ariba, Coupa) that don't include financial health monitoring.
- **Price sensitivity:** Would pay $19/month without hesitation — less than 1% of existing supply chain tool spend.
- **Why existing free tools fail:** Yahoo Finance shows raw ratios but doesn't say what they mean for supplier risk. Simply Wall St gives a "snowflake" optimized for stock-buying decisions, not vendor management. Neither offers bulk supplier import, risk recommendations, or sanctions screening.
- **First "aha" moment:** Imports a CSV of 12 supplier tickers, sees one flagged Red with "High Risk: debt-to-equity at 3.1x (industry norm: < 1.5x), revenue declined 22% YoY. Recommend qualifying backup supplier." Forwards the PDF to their VP of Operations before the quarterly vendor review.

### Persona 2: B2B Sales Team Lead at a SaaS Startup

- **Role:** Head of sales or senior AE at a 5–20 person B2B company selling $10K+ annual contracts
- **Core pain:** "We spent 6 weeks courting a prospect only to find out they're in a hiring freeze and bleeding cash. I need a 30-second financial health check before investing pipeline time."
- **Current tools:** Spends $50–200/month on sales tools (LinkedIn Sales Nav, Apollo). None include prospect financial health.
- **Price sensitivity:** Would pay $19/month to avoid one wasted deal cycle per quarter.
- **First "aha" moment:** Runs a prospect through FirmPulse before a pitch call, sees "Low Risk: net income turned positive last quarter, current ratio healthy at 2.1x." Goes into the meeting confident they can close.

### Persona 3: Independent Business Consultant

- **Role:** Freelance strategy or management consultant serving 3–8 clients simultaneously
- **Core pain:** "Before every client meeting I spend 2 hours Googling their financials and manually pasting numbers into a slide deck."
- **Current tools:** Spends $100–300/month on research tools. Cobbles together data from multiple free sources.
- **Price sensitivity:** Would pay $19/month to save 2+ hours per client engagement.
- **First "aha" moment:** Generates a polished PDF risk brief in 10 seconds and emails it to a client before a board meeting. Looks like a $500/hour analyst.

---

## Section 3 — API Integrations

### Financial Modeling Prep (FMP)

- **Base URL:** `https://financialmodelingprep.com/api/v3`
- **Auth:** API Key (free tier, obtainable with email signup, no credit card)
- **Rate limits:** 250 requests/day on free tier
- **Data provided:** Company profiles, income statements (quarterly/annual), balance sheet statements, cash flow statements, financial ratios, key metrics, stock price changes, sector/industry classification, full stock list
- **How it's used in FirmPulse:**
  - `/profile/{ticker}` — Company name, sector, industry, market cap, CEO, description, HQ country, logo URL. Powers the company header card and provides sector for industry peer context thresholds.
  - `/income-statement/{ticker}?period=quarter&limit=8` — 8 quarters of revenue, gross profit, net income, EPS. Powers the revenue trend sparkline, margin analysis, and YoY growth calculation for the risk score.
  - `/balance-sheet-statement/{ticker}?period=quarter&limit=4` — Total debt, total assets, cash, shareholders equity. Powers the leverage assessment and debt-to-equity ratio.
  - `/ratios/{ticker}?limit=4` — Current ratio, quick ratio, debt-to-equity, ROE, net profit margin. These six ratios feed directly into the Supplier Risk Score algorithm.
  - `/key-metrics/{ticker}?limit=4` — Revenue per share, PE ratio, working capital. Powers the "Key Metrics" summary cards.
  - `/stock/list` — Full list of US-listed tickers and company names. Called once, cached for 7 days. Powers the autocomplete search covering all ~4,000 US-listed companies.
- **Failure mode:** If FMP is down or rate-limited, show cached data with a "Last updated X hours ago" timestamp badge. If no cache exists for a ticker, show "Financial data temporarily unavailable — try again in a few minutes" with a 10-second auto-retry countdown. The stock price card (from Twelve Data) still renders independently.

### Twelve Data

- **Base URL:** `https://api.twelvedata.com`
- **Auth:** API Key (free tier, obtainable with email signup, no credit card)
- **Rate limits:** 8 requests/minute, 800 requests/day on free tier
- **Data provided:** Real-time and historical stock prices, daily OHLCV data, 52-week highs/lows, volume
- **How it's used in FirmPulse:**
  - `/price?symbol={ticker}` — Current stock price displayed in the header card.
  - `/time_series?symbol={ticker}&interval=1day&outputsize=90` — 90 trading days of price history. Powers the stock performance line chart.
  - `/quote?symbol={ticker}` — Day change percentage, 52-week high/low, volume. Supplementary metrics beside the stock chart.
- **Failure mode:** If Twelve Data is down, hide the stock price chart section and show "Stock price data temporarily unavailable" in the header. The Supplier Risk Score still calculates from FMP ratio data — stock price is not part of the risk score formula.

### OpenSanctions

- **Base URL:** `https://api.opensanctions.org`
- **Auth:** API Key (free tier available, email signup, no credit card). Requires `Authorization: ApiKey <key>` header.
- **Rate limits:** 500 requests/day on free tier
- **Data provided:** Sanctions lists, PEP (politically exposed persons) data, financial crime watchlists from 40+ international regulators
- **How it's used in FirmPulse:**
  - `/search/default?q={companyName}&schema=Company` — Searches sanctions databases for the company name (from FMP profile). Returns match results with match score, dataset source, and entity type.
  - `/search/default?q={ceoName}&schema=Person` — Searches for the company's CEO/key officer against PEP and sanctions lists.
  - Results are displayed as a compliance status badge on the report: "No sanctions matches" (green checkmark) or "Potential sanctions match — review required" (amber warning with expandable details).
- **Failure mode:** If OpenSanctions is down or rate-limited, show "Compliance screening unavailable" with a neutral gray badge. The risk score and financial data still render normally. Compliance data is supplementary and never blocks the report.
- **Caching:** Results cached for 7 days per company. Sanctions lists update infrequently. 500 calls/day supports ~250 new company compliance checks per day — well above the FMP bottleneck of ~50 new lookups/day.

### REST Countries

- **Base URL:** `https://restcountries.com/v3.1`
- **Auth:** None
- **Rate limits:** Unlimited
- **Data provided:** Country flags (SVG), currencies, region, population
- **How it's used in FirmPulse:** Enriches the company header card with the HQ country's flag icon and local currency symbol (sourced from FMP's `country` field, then looked up via `/alpha/{code}`). Called once per company profile load and cached indefinitely.
- **Failure mode:** If down, omit the country flag icon and show country name as plain text. Non-critical — degrades gracefully with no impact on risk scoring.

### Frankfurter

- **Base URL:** `https://api.frankfurter.app`
- **Auth:** None
- **Rate limits:** Unlimited
- **Data provided:** Real-time and historical currency exchange rates for 30+ currencies
- **How it's used in FirmPulse:** Converts financial figures (revenue, market cap, debt) from USD to the user's preferred local currency. Called via `/latest?from=USD&to={userCurrency}` when a non-USD user views a report. Rate cached for 4 hours.
- **Failure mode:** If down, show all figures in USD with a note: "Showing USD — currency conversion temporarily unavailable." Non-critical enhancement.

---

## Section 4 — Core User Flows

### Onboarding Flow (3 steps to value)

1. **User lands on homepage** → sees hero section with a large search input: "Check any public company's risk profile — enter a ticker (e.g., AAPL)" → **System** pre-renders the page with no signup gate.
2. **User types "AAPL" and presses Enter** → **System** fires API calls to FMP, Twelve Data, and OpenSanctions, calculates Supplier Risk Score, and renders the full report at `/report/AAPL` in under 3 seconds.
3. **User sees the risk score, risk recommendation, revenue chart, ratio gauges with peer context, and compliance badge** → **System** shows a sticky banner: "Track AAPL on your watchlist — create a free account."

No signup. No configuration. Value in under 10 seconds.

### Flow 1: CSV Supplier Import

1. **User** opens the dashboard (logged in, Pro tier).
2. **User** clicks "Import Suppliers" button in the dashboard toolbar.
3. **System** opens file picker filtered to .csv files.
4. **User** selects a CSV file containing supplier tickers (first column or column header "ticker").
5. **System** parses the CSV, validates each ticker against the cached full-ticker index, and shows a preview: "Found 15 tickers. 13 valid, 2 not found (ACME, XYZCO — these may be private companies not listed on US exchanges)."
6. **User** confirms import.
7. **System** adds the 13 valid tickers to the watchlist and begins fetching risk data for each (staggered to respect API rate limits).
8. **System** shows the watchlist dashboard with the new companies appearing as "Loading..." rows that populate as data arrives.

### Flow 2: Daily Supplier Watchlist Check

1. **User** opens FirmPulse dashboard (logged in).
2. **System** loads watchlist grid showing all tracked companies with: name, Supplier Risk Score badge, risk recommendation tag, score delta since last check, stock price change, compliance status, last updated timestamp.
3. **User** notices a Red alert badge on a supplier row with recommendation "High Risk: Reduce Exposure."
4. **User** clicks the row to expand the inline detail card.
5. **System** shows the flagged metrics with peer context: "Debt-to-equity: 3.1x (industry norm: < 1.5x)", "Net margin: -4.2% (was +1.8% last quarter)", "Revenue growth: -18% YoY."
6. **User** clicks "Export PDF Brief."
7. **System** generates a one-page PDF and triggers download.
8. **User** emails the PDF to their VP of Operations.

### Flow 3: Pre-Meeting Prospect Research

1. **User** types a prospect's ticker in the dashboard search bar.
2. **System** shows autocomplete matching against all US-listed companies (~4,000 tickers).
3. **User** selects the company → System navigates to `/report/{ticker}`.
4. **System** renders the full risk report with risk score, recommendation, peer context, compliance badge.
5. **User** clicks "Add to Watchlist" → company saved to tracked list.
6. **User** clicks "Generate Brief" → downloads a polished PDF risk brief.

---

## Section 5 — Design System

```
Colors:
  primary:        #0F766E
  bg:             #FFFFFF
  surface:        #F8FAFC
  border:         #E2E8F0
  text-primary:   #0F172A
  text-secondary: #64748B
  accent:         #0EA5E9
  success:        #10B981
  error:          #EF4444
  warning:        #F59E0B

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

Light mode is the default — this is a business tool used by procurement managers and sales teams in corporate environments. The teal primary (#0F766E) conveys trust, stability, and financial competence. The sky-blue accent (#0EA5E9) provides clear visual distinction for interactive elements (buttons, links, focused inputs) against the teal brand color. DM Sans headings paired with Inter body text read as professional and data-focused. Risk score badges use the semantic colors: success (#10B981) for Green/Low Risk, warning (#F59E0B) for Amber/Elevated Risk, error (#EF4444) for Red/High Risk.

---

## Section 6 — Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing Page | No | Marketing hero with ticker search input — instant access to any company risk report |
| `/report/:ticker` | Company Risk Report | No | Full risk assessment for a single company — shareable public URL |
| `/dashboard` | Supplier Watchlist | Yes | Grid of tracked suppliers with risk scores, recommendations, compliance status, and score deltas |
| `/dashboard/import` | CSV Import | Yes (Pro) | Upload a CSV of supplier tickers to bulk-populate watchlist |
| `/dashboard/compare` | Compare View | Yes | Side-by-side comparison of 2–4 companies (v2) |
| `/settings` | Account Settings | Yes | Profile, preferred currency, email alert preferences |
| `/login` | Auth Page | No | Sign in / sign up form (email + password) |

---

## Section 7 — Pricing

### Free — $0/month

- Unlimited risk report lookups via search (any US-listed ticker)
- Track up to 3 companies on watchlist
- Manual refresh only (no auto-update)
- 2 PDF exports per month
- Compliance screening on report pages
- **Who it's for:** Occasional users checking a company before a meeting or call
- **Upgrade trigger:** "You've used your 2 PDF exports this month. Upgrade to Pro for unlimited exports, CSV import, and daily auto-refresh."

### Pro — $19/month

- Track up to 20 companies on watchlist
- Daily auto-refresh of all watchlist data
- Unlimited PDF exports
- CSV supplier list import
- Email alerts when a company's risk score drops by 10+ points
- Local currency conversion for all financial figures
- **Who it's for:** Procurement managers and B2B sales leads who actively monitor a portfolio of suppliers or prospects

### Team — $49/month

- Track up to 50 companies on watchlist
- Everything in Pro
- Up to 5 team members with shared access
- Shared watchlist with per-company annotations and notes
- Weekly digest email summarizing all watchlist risk changes
- CSV export of full watchlist data
- **Who it's for:** Operations teams, sales departments, and consulting firms sharing supplier intelligence across multiple people

---

## Section 8 — Key User Flows (Detailed)

### Flow 1: First Visit → First Risk Report

1. User lands on the FirmPulse landing page (from Google search: "supplier financial health check" or "company risk assessment tool").
2. User types "TSLA" in the hero search input. System shows autocomplete: "TSLA — Tesla, Inc." matched from the full US-listed company index (~4,000 tickers, cached from FMP `/stock/list`).
3. User selects TSLA → System redirects to `/report/TSLA`.
4. System fires parallel requests:
   - FMP `/profile/TSLA` (company header data + sector for peer context)
   - FMP `/income-statement/TSLA?period=quarter&limit=8` (revenue trends)
   - FMP `/balance-sheet-statement/TSLA?period=quarter&limit=4` (debt/leverage)
   - FMP `/ratios/TSLA?limit=4` (health ratios)
   - FMP `/key-metrics/TSLA?limit=4` (supplementary metrics)
   - Twelve Data `/time_series?symbol=TSLA&interval=1day&outputsize=90` (stock chart)
   - Twelve Data `/quote?symbol=TSLA` (current quote data)
   - OpenSanctions `/search/default?q=Tesla Inc&schema=Company` (compliance check)
5. System calculates the Supplier Risk Score: weighted average of 6 financial ratios — current ratio (15%), debt-to-equity (20%), revenue growth YoY (20%), net profit margin (15%), quick ratio (15%), return on equity (15%). Each ratio maps to a 0–100 sub-score using industry-standard thresholds. Weighted sum produces a final score. Green (Low Risk): 70–100, Amber (Elevated Risk): 40–69, Red (High Risk): 0–39.
6. System generates a risk recommendation based on score and trend:
   - Score 70–100, stable or improving: "Low Risk — Monitor routinely"
   - Score 70–100, declining (dropped 10+ points in last quarter): "Watch — Declining indicators. Review at next vendor assessment."
   - Score 40–69: "Elevated Risk — Consider qualifying backup supplier. Key concerns: [top 2 flagged ratios]"
   - Score 0–39: "High Risk — Recommend reducing exposure. Evaluate alternative suppliers immediately."
7. System renders the full report page:
   - **Header card:** Company name, logo, sector, industry, HQ country with flag, market cap, CEO, stock price.
   - **Risk Score badge** (color-coded) with recommendation tag.
   - **Compliance badge:** "No sanctions matches" (green checkmark) or "Potential sanctions match — review details" (amber warning, expandable).
   - **Revenue trend sparkline** (8 quarters) with YoY growth annotation.
   - **Ratio gauge cards** (6 ratios), each showing the company value, a gauge visualization, and an industry-standard threshold band (e.g., "Healthy: > 1.5x" for current ratio) so users see where this company falls relative to norms.
   - **90-day stock performance chart.**
   - **Key metrics summary cards** (PE ratio, working capital, revenue per share).
8. User scrolls the report, sees risk recommendation and flagged ratios.
9. User clicks "Track TSLA" → System shows signup modal.
10. User creates an account (email + password) → TSLA is auto-added to watchlist.
11. System navigates to the dashboard with TSLA as the first tracked company.
- **Error — ticker not found:** "Company not found. Check the ticker symbol or try searching by company name." Search input remains focused for retry.
- **Error — FMP rate-limited:** "We're experiencing high demand. Your report will load shortly." Show a skeleton UI with a 10-second auto-retry. If retry fails, show "Please try again in a few minutes."
- **Error — partial data:** If Twelve Data fails but FMP succeeds, render the report without the stock chart. Risk score is unaffected. If OpenSanctions fails, show "Compliance screening unavailable" with gray badge. Report still fully functional.

### Flow 2: CSV Supplier Import and Risk Overview

1. User logs into `/dashboard` (Pro tier, 5 existing companies tracked).
2. User clicks "Import Suppliers" button in the dashboard toolbar.
3. System opens file picker filtered to `.csv` files.
4. User selects `suppliers-q1.csv` containing 12 rows with tickers.
5. System parses the CSV (first column or column header "ticker"), validates each against the full ticker index, and shows a preview modal: "Found 12 tickers. 10 valid, 2 not found: ACMECORP, PRIVCO (these may be private companies not listed on US exchanges)."
6. User clicks "Import 10 Suppliers."
7. System adds the 10 tickers to the watchlist (now 15 total, within Pro's 20-company limit). New rows appear with "Loading..." state.
8. System stagger-fetches risk data for each new company (respecting FMP's 250/day and Twelve Data's 8/min limits). Each company populates as data arrives: risk score badge, recommendation tag, compliance status.
9. After all data loads (~30 seconds for 10 companies), user sees the full watchlist grid with risk scores for their entire supply base.
10. User sorts by risk score (ascending) to see highest-risk suppliers first.
- **Error — CSV parse failure:** "Could not parse the CSV file. Ensure the file has one ticker per row in the first column." User can retry with a corrected file.
- **Error — exceeds tier limit:** "Your Pro plan supports 20 tracked companies. You have 5 existing + 10 new = 15 to add. All 10 companies were added successfully." If the total would exceed 20: "Import would exceed your 20-company limit. 15 companies were added. Upgrade to Team (50 companies) to add more."
- **Error — rate limit during bulk fetch:** "Some companies are still loading due to API limits. Data will appear within the next few minutes." System queues remaining fetches and processes them as rate limits allow.

### Flow 3: Watchlist Monitoring with Risk Alert

1. User opens `/dashboard` (logged in, 15 companies tracked, Pro tier).
2. System loads cached data for all 15 companies (last refresh < 24 hours).
3. System renders a grid with columns: Company (logo + name), Risk Score (color badge), Recommendation, Score Delta (change since last refresh), Revenue Trend (mini sparkline), Stock Delta % (day change), Compliance Status, Last Updated.
4. User sees one row highlighted with a red left-border: "Score dropped from 68 to 31 (minus 37 points). Recommendation: High Risk — Reduce Exposure."
5. User clicks the row → inline detail card expands below the row.
6. System shows flagged metrics with industry context:
   - "Debt-to-equity: 3.1x (industry norm: < 1.5x)" — flagged red
   - "Net margin: -4.2% (was +1.8% last quarter)" — flagged red
   - "Revenue growth: -18% YoY" — flagged amber
   - "Current ratio: 0.7x (healthy: > 1.5x)" — flagged red
7. User clicks "Export Brief" → System generates a one-page PDF:
   - Company header, risk score with trend arrow, recommendation, flagged metrics with peer context, compliance status, 90-day stock chart, key financial data table.
8. User downloads PDF and forwards it to their procurement director with a note: "We need to discuss backup suppliers for this vendor."
- **Error — refresh failure for one company:** Show an "Update failed" warning badge on that row. All other companies display normally. Tooltip: "Data from [timestamp]. Refresh failed — will retry automatically."
- **Error — all refreshes fail (FMP outage):** Show a top-level banner: "Data refresh unavailable. Showing last known data." All timestamps visible.

---

## Section 9 — Technical Constraints

### Performance Targets

- Initial risk report render (cold, no cache): < 3 seconds including all API round-trips
- Cached risk report render (data < 24h old): < 500ms
- Watchlist dashboard load (20 companies, all cached): < 1 second
- PDF brief generation (client-side): < 2 seconds
- Search autocomplete response: < 200ms (from cached full-ticker index)
- CSV import parse and validate: < 1 second for files up to 100 rows

### Data Handling

- **Client-side:** Dashboard rendering, chart rendering (lightweight chart library), risk score calculation from ratios, risk recommendation generation, PDF generation (using browser-native or a lightweight library like jsPDF), search autocomplete from cached full-ticker list, CSV parsing (Papa Parse or native FileReader), localStorage for UI preferences.
- **Server-side (Next.js API routes):** API key management for FMP, Twelve Data, and OpenSanctions (keys stored as environment variables, never exposed to client), response caching in Supabase, rate limit tracking, watchlist CRUD, user authentication, staggered bulk-fetch queue for CSV imports.
- All external API calls are proxied through Next.js API routes (`/api/fmp/[...path]`, `/api/twelvedata/[...path]`, `/api/sanctions/[...path]`) to keep API keys server-side.

### Rate Limit Strategy

- **FMP (250 requests/day free):**
  - Company profiles cached for 7 days (rarely changes).
  - Financial statements (income, balance sheet) cached for 24 hours. In practice, this data updates quarterly, so most cache hits are valid for 90 days. The 24-hour TTL ensures freshness during earnings season.
  - Ratios and key metrics cached for 24 hours.
  - `/stock/list` (full ticker index) cached for 7 days. Costs 1 call per 7 days — negligible.
  - Initial company lookup costs ~5 FMP calls. Subsequent visits within 24h cost 0 FMP calls.
  - At 250 calls/day: supports ~50 new company lookups per day (5 calls each). CSV import of 10 companies costs ~50 FMP calls — manageable within daily budget.
  - When daily volume exceeds 200 calls consistently: upgrade to FMP Starter plan ($14/month for 10,000 calls/day). Revenue from Pro subscribers ($19/month x 10+ users) covers the cost.

- **Twelve Data (800 requests/day, 8 requests/minute free):**
  - Stock price data cached for 1 hour during US market hours (9:30am–4pm ET), 12 hours outside market hours.
  - Time series (90-day chart) cached for 6 hours.
  - Each company daily refresh: 2 Twelve Data calls (price + time series).
  - 800 calls/day supports refreshing ~400 companies per day. At 20 companies per Pro user: supports ~20 active Pro users.
  - Minute-level throttle (8/min): watchlist refreshes and CSV import fetches are staggered via a server-side queue.

- **OpenSanctions (500 requests/day free):**
  - Compliance results cached for 7 days per company (sanctions lists update monthly, not hourly).
  - Each company lookup: 1–2 calls (company name search + optional CEO name search).
  - 500 calls/day supports ~250 new compliance checks per day — well above the FMP bottleneck of ~50 new lookups/day.
  - Compliance screening is supplementary: if rate-limited, the report renders without it.

- **Frankfurter & REST Countries:** No rate limit concerns. Cache Frankfurter rates for 4 hours, REST Countries data for 30 days.

### Persistence

- **Supabase:** User accounts (email + password auth), watchlist entries (user_id, ticker, added_at, notes), user preferences (preferred_currency, alert_threshold), cached API responses (ticker, endpoint, response_json, cached_at, ttl_hours), full ticker index (ticker, company_name — refreshed every 7 days from FMP `/stock/list`), PDF export count per user per month (for free tier gating).
- **localStorage:** Last searched ticker (for quick return), UI state (sidebar collapsed, sort order, grid column widths). Wrapped in isolated try/catch to handle Safari private mode and quota errors.
- Financial data in Supabase is a cache, not a source of truth. If cache is cleared, data re-fetches from APIs on next request.

---

## Section 10 — v1 vs v2 Scope

### v1 — Build Now

- Single company risk report page (`/report/:ticker`) with Supplier Risk Score badge, risk recommendation tag, revenue sparkline, ratio gauge cards with industry-standard threshold bands, 90-day stock chart, and compliance screening badge
- Supplier Risk Score algorithm: weighted average of 6 ratios (current ratio 15%, debt-to-equity 20%, revenue growth YoY 20%, net margin 15%, quick ratio 15%, ROE 15%) with Green/Amber/Red thresholds mapped to Low Risk/Elevated Risk/High Risk
- Risk recommendation engine: score + trend produces actionable recommendation (Monitor / Watch / Qualify Backup / Reduce Exposure) with specific flagged ratios cited
- Compliance screening via OpenSanctions (company name + CEO name search against sanctions and PEP lists)
- Ticker search with company name autocomplete over all US-listed tickers (~4,000 companies from FMP `/stock/list`, cached 7 days)
- Supplier watchlist dashboard with grid view (up to 3 companies free, 20 for Pro) showing risk scores, recommendations, compliance status, score deltas
- CSV supplier list import (Pro feature): upload a CSV of tickers to bulk-populate watchlist
- PDF export of single-company risk brief (2/month free, unlimited Pro)
- Email + password authentication via Supabase
- Server-side API proxying for FMP, Twelve Data, and OpenSanctions
- Response caching in Supabase with TTL-based invalidation
- Free tier + Pro tier ($19/month)
- Mobile-responsive layout
- Shareable report URLs (public, no auth required to view)

### v2 — Build After Validation

- Side-by-side company comparison view (2–4 companies)
- Team tier ($49/month) with shared watchlists, annotations, and member management
- Email alerts when a company's risk score drops by a configurable threshold
- Weekly digest email summarizing all watchlist risk score changes
- CSV export of full watchlist data (all metrics in tabular format)
- Local currency conversion for all financial figures (Frankfurter integration)
- Historical risk score tracking (chart showing score over past 12 months)
- Industry-specific benchmarking (compare a company's ratios to sector medians from accumulated data)
- Custom scoring weights (let users adjust ratio importance per their industry)
- Supplier risk matrix visualization (scatter plot of risk score vs. strategic importance)
- Supply chain concentration alerts (flag when multiple tracked suppliers share the same sector or geography)

### Boundary Statement

v1 ships when: a user can search any US-listed public company by ticker, view a risk report with a scored assessment, risk recommendation, compliance screening, and financial charts, save up to 3 companies to a watchlist, import suppliers via CSV (Pro), and export a PDF risk brief. v2 begins when: 50 user accounts have been created and at least 10 users have added 3+ companies to their watchlist.
