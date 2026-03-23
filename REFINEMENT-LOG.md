# Refinement Log — FirmPulse

## Critic Issues Addressed

### Issue 1: Differentiation is critically weak
**What changed:** Repositioned the entire product from "financial health reports" to "supplier risk intelligence." Added four concrete product-level differentiators that investor tools do not offer: (1) Actionable risk recommendations (Monitor / Watch / Qualify Backup / Reduce Exposure) that map directly to vendor management workflows — Simply Wall St gives a snowflake score but never says "find a backup supplier." (2) Compliance screening via OpenSanctions for sanctions/PEP checks — no investor tool screens companies against sanctions databases because investors don't need to, but procurement teams do for vendor onboarding. (3) CSV supplier list import for bulk assessment of an entire supply base — a workflow investor tools have no reason to support. (4) Industry peer context on every ratio gauge showing where a company falls against industry-standard thresholds — answering "is this normal?" not just "what is it?"

**Why:** The Critic correctly identified that the original spec was a "financial ratios dashboard" competing directly with Simply Wall St ($10/month), GuruFocus (free), Macrotrends (free), and Stock Analysis (free). The refined spec now offers capabilities that investor tools have no reason to build — sanctions screening, bulk supplier import, procurement-specific recommendations — creating a defensible niche in the supplier risk monitoring space rather than the crowded investor analytics space.

### Issue 2: "Business decision" framing needs to become "business decision" features
**What changed:** Added procurement-specific features throughout the spec: (1) Risk Recommendation Engine that translates scores + trends into actionable procurement guidance with specific flagged ratios cited (not just a number, but "Elevated Risk — Consider qualifying backup supplier. Key concerns: debt-to-equity 3.1x, revenue -18% YoY"). (2) CSV Supplier Import flow with full error handling — lets procurement managers upload their supplier list and assess the entire supply base at once. (3) Industry threshold bands on every ratio gauge — shows where a company sits relative to standard healthy ranges. (4) Compliance screening badge — sanctions/PEP data that procurement teams need for vendor onboarding. Added dedicated CSV Import user flows in both Section 4 (Flow 1) and Section 8 (Flow 2) with complete error handling for parse failures, tier limit exceeded, and rate limiting during bulk fetch. Reframed the dashboard from "Watchlist Dashboard" to "Supplier Watchlist" with recommendation tags and compliance status columns in the grid.

**Why:** The Critic specifically called out that the original spec "claims to serve procurement managers but ships investor-grade features" and asked for procurement-specific capabilities: CSV import, custom alert context, recommendations not just scores. The refined spec delivers all of these as v1 features, not v2 deferrals, ensuring the product ships with genuine procurement differentiation from day one.

### Issue 3: FolioLens API overlap
**What changed:** Added an explicit "Positioning vs. FolioLens" paragraph in Section 1 that acknowledges the shared API backbone (FMP + Twelve Data) and explains how the two products coexist: FirmPulse serves procurement/operations teams with individual-company risk assessment; FolioLens serves investors with portfolio-level exposure analysis. Different buyers, different workflows, different interfaces. Each project uses its own API keys with no shared budget constraint.

**Why:** The Critic flagged that both products sharing FMP + Twelve Data creates "brand confusion and API budget competition." The spec now directly addresses both concerns: positioning is clearly distinct (supplier risk intelligence vs. portfolio exposure analysis), and the API key separation is explicitly stated. The two products occupy the same data layer but completely different product categories — like how multiple SaaS products can use Stripe without being competitors.

### Issue 4: Free tier conversion is weak
**What changed:** Tightened the free tier conversion funnel: (1) Reduced PDF exports from 3/month to 2/month on free tier — the consultant persona who checks 2+ clients per month now hits the paywall by their third engagement. (2) Made CSV supplier list import a Pro-only feature — the procurement manager who wants to assess their full supply base must upgrade. (3) Changed the upgrade trigger message from "you've used all 3 watchlist slots" to "you've used your 2 PDF exports this month. Upgrade to Pro for unlimited exports, CSV import, and daily auto-refresh." This fires more frequently (every month for active users) and for a broader set of personas (consultants hit the PDF limit before the watchlist limit). The ungated report page is fully preserved — the Critic praised the 3-step, no-signup onboarding flow at 8/10.

**Why:** The Critic identified that "3 watchlist slots + unlimited lookups means the casual user never hits a paywall." The refined pricing creates a tighter funnel: ungated reports (great for SEO and first impression) → free account with limited exports (captures the casual user who needs a PDF) → Pro for power features (captures the procurement manager who needs bulk import and unlimited exports). The path from "casual viewer" to "paying user" is now shorter without adding friction to the first visit.

### Issue 5: Autocomplete coverage gap
**What changed:** Replaced the "S&P 500 + common tickers" pre-loaded list with a full US-listed company index (~4,000 tickers) sourced from FMP's `/stock/list` endpoint. This endpoint is called once and cached for 7 days, costing 1 FMP call per week — negligible impact on the 250/day budget. The autocomplete search now covers all US-listed companies, including mid-cap industrial suppliers that procurement managers monitor. Updated the search autocomplete in all relevant flows (Section 4, Section 8) to reference the full ticker index. Added a performance target: CSV import parse and validate under 1 second for files up to 100 rows.

**Why:** The Critic correctly identified that a procurement manager monitoring a mid-cap industrial supplier won't find them in the S&P 500. The full ticker index from FMP's existing `/stock/list` endpoint solves this completely with a single cached API call and no additional API cost.

## API Changes

**Added: OpenSanctions** (`https://api.opensanctions.org`)
- **What it provides:** Sanctions lists, PEP (politically exposed persons) data, financial crime watchlists from 40+ international regulators
- **Auth:** API Key (free tier available, email signup, no credit card). Requires `Authorization: ApiKey <key>` header.
- **Rate limits:** 500 requests/day on free tier
- **Why it was added:** Addresses Issue 1 (differentiation) and Issue 2 (procurement-specific features). Compliance screening is a genuinely unique signal for procurement teams that no investor-focused competitor offers. Simply Wall St, GuruFocus, and Yahoo Finance do not screen companies against sanctions databases because investors don't need to — but procurement teams performing vendor onboarding and ongoing due diligence do. The Critic's Issue 1 explicitly requested "supply-chain-specific signals" that investor tools don't offer, and sanctions/PEP screening is precisely such a signal.
- **Implementation cost:** 1–2 API calls per company, cached for 7 days. 500 calls/day far exceeds the FMP bottleneck of ~50 new lookups/day. Graceful degradation if unavailable — report renders without compliance data.

No existing APIs were removed or changed. All 4 original APIs (FMP, Twelve Data, REST Countries, Frankfurter) remain with identical configurations.

## Post-Refinement Self-Scores

| Dimension        | Score | Rationale |
|-----------------|-------|-----------|
| Market          | 8/10  | Same strong buyer personas with clearer differentiation from free alternatives. The "why not Yahoo Finance?" question now has concrete answers: sanctions screening, risk recommendations, CSV import, peer context. Price point remains justified against existing tool spend. Not 9/10 because the core financial data is still publicly available — the moat is in the analysis and workflow layer, not proprietary data. |
| Differentiation | 7/10  | Significantly improved from 5/10. Four product-level differentiators (risk recommendations, compliance screening, CSV import, peer thresholds) that investor tools genuinely do not offer. Not 8/10 because the underlying data still comes from the same public APIs that competitors access — a well-funded competitor could replicate the features. The differentiation is real but not deeply defensible. |
| Product Flow    | 8/10  | Preserved the ungated 3-step onboarding that the Critic rated 8/10. Added CSV import flow with comprehensive error handling. Tightened free-to-paid conversion (2 PDFs/month, Pro-only CSV import) without adding friction to the first-visit experience. |
| Technical       | 8/10  | All 5 APIs verified in the catalog with correct auth methods and rate limits. OpenSanctions adds minimal complexity (1–2 calls per company, cached 7 days, graceful degradation). CSV import adds a bulk-fetch queue but is well within rate limit math (10 companies = ~50 FMP calls, fits in daily budget). The `/stock/list` endpoint for full autocomplete costs 1 call per 7 days. |
| Design          | 7/10  | Differentiated accent (#0EA5E9 sky-blue) from primary (#0F766E teal) for visual hierarchy between brand identity and interactive elements. Light mode and teal branding remain appropriate for corporate users. Professional and intentional but not highly distinctive — consistent with the Critic's original 7/10 assessment, which was not flagged as an issue to address. |
| **TOTAL**       | **38/50** | |
