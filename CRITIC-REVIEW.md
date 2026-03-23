# Critic Review — FirmPulse

## Score Summary
| Dimension        | Score | Notes |
|-----------------|-------|-------|
| Market          | 7/10  | Real buyers, realistic price, identifiable channels — but free alternatives are everywhere |
| Differentiation | 5/10  | Simply Wall St, GuruFocus, and Yahoo Finance already do this. "Business decision" framing is marketing, not product. |
| Product Flow    | 8/10  | Type ticker → see report. 3 steps, no signup gate. Clean. |
| Technical       | 8/10  | All 4 APIs verified in catalog. Caching strategy is detailed and realistic. |
| Design          | 7/10  | Light mode for corporate users is correct. Teal conveys trust. Intentional choices. |
| **TOTAL**       | **35/50** | |

## Detailed Findings

### Market (7/10)

The three personas are well-defined and grounded in real pain. Procurement managers monitoring supplier stability, B2B sales teams qualifying prospects, and consultants prepping briefings — all of these are real jobs with real budgets. The $19/month price point is plausible against their existing spend ($500–2K/year on supply chain tools, $50–200/month on sales tools).

The distribution channel is clear: Google search for "company financial health check" has real volume, and the ungated report page is good SEO bait.

The reason this isn't an 8: the buyer's current alternative is often "free." Yahoo Finance shows the same ratios. Macrotrends shows the same charts. SimplyWallSt does a health snowflake for $10/month. The procurement manager who "does it manually or not at all" may not jump to $19/month when Yahoo Finance is one tab away. The spec needs a stronger argument for why existing free tools are inadequate for these specific personas.

### Differentiation (5/10)

This is the weak dimension. The spec describes a product that fetches financial ratios from FMP, computes a weighted health score, and displays it with charts. This is exactly what Simply Wall St does (with a "snowflake" score), what GuruFocus does (with a "financial strength" score), and what Stock Analysis does (with a "financial health" section). All of them are free or cheaper than $19/month.

The "is this company safe to do business with?" framing is good positioning, but it's a tagline, not a product differentiator. The actual feature set — health score, ratio gauges, revenue sparklines, PDF export, watchlist — is identical to what investor-focused tools already ship.

**Specific competitors:**
- Simply Wall St ($10/month) — visual financial health snowflake, watchlist, company reports, PDF-exportable
- GuruFocus (free tier) — financial strength scores, ratio analysis, customizable alerts
- Macrotrends (free) — financial ratios, revenue charts, income statements, all in a clean UI
- Stock Analysis (free) — financial health scores, ratio breakdowns, stock charts
- Yahoo Finance (free) — all the same underlying data

**Portfolio overlap check:** FolioLens (queued) uses the same two primary APIs (Financial Modeling Prep + Twelve Data) for a related financial analysis use case. While FolioLens is portfolio-level exposure analysis and FirmPulse is individual company health, sharing the same API backbone and the same general "financial intelligence" category creates brand confusion and API budget competition. Not a duplicate mechanism, but uncomfortably close.

### Product Flow (8/10)

Onboarding steps to value: **3**

1. Land on homepage
2. Type ticker, press Enter
3. See health score and full report

No signup, no configuration, value in under 10 seconds. This is well-designed. The ungated report page with a gentle "save to watchlist" CTA is the right approach for a tool competing with free alternatives.

The watchlist flows (daily check, pre-meeting research) are clear and logical. The PDF brief as a shareable artifact is a smart touch — it gives the user something to forward to a colleague, which is both useful and viral.

The only friction: the autocomplete search is limited to "S&P 500 + common tickers" — if a procurement manager searches for a mid-cap supplier that's not in the pre-loaded list, they need to know the exact ticker. The spec should address how non-S&P-500 lookups work.

### Technical Feasibility (8/10)

**API verification against catalog:**
| API | In Catalog? | Auth Correct? | Rate Limit Correct? |
|-----|------------|---------------|---------------------|
| Financial Modeling Prep | ✅ Yes | ✅ API Key, no CC | ✅ 250 req/day free |
| Twelve Data | ✅ Yes | ✅ API Key, no CC | ✅ 8 req/min, 800 req/day |
| REST Countries | ✅ Yes | ✅ None | ✅ Unlimited |
| Frankfurter | ✅ Yes | ✅ None | ✅ Unlimited |

All four APIs are in the catalog with correct auth methods and rate limits. No unverified APIs. No invented capabilities.

The rate limit math is thorough and realistic. The caching strategy (profile 7d, financials 24h, stock price 1h during market hours) is well-calibrated to the actual data update frequency. The spec correctly identifies that financial statements update quarterly, so the 24h TTL is conservative.

The FMP budget is tight (250/day = ~50 new lookups), but the spec acknowledges this and plans the upgrade path. The Twelve Data minute-level throttle (8/min) with staggered server-side queue is a smart detail.

Failure modes are specified for every API, including graceful degradation (stock chart hides if Twelve Data fails, health score still works from FMP data alone). This is above-average spec quality for technical detail.

### Design Coherence (7/10)

The design choices are intentional and justified:
- Light mode for corporate/procurement users in office environments — correct
- Teal primary (#0F766E) — conveys trust and financial competence without being cold
- DM Sans headings + Inter body — professional and readable
- Color-coded health badges (Green/Amber/Red) — instantly scannable

The spec explicitly explains *why* these choices were made ("reliable data tool rather than fintech startup"), which is a good sign. It's not the generic dark+purple+Inter pattern.

The reason it's not an 8: Inter body font is everywhere, and the overall system (white bg + slate text + teal accent) is clean but not distinctive. A procurement manager wouldn't mistake this for another tool based on visual identity alone. It's professional and appropriate, but not memorable.

## Issues to Address

1. **Differentiation is critically weak.** Simply Wall St does the same thing for $10/month with a larger data set. The spec needs a product-level differentiator, not just a marketing-level one. Suggestion: lean hard into the non-investor use case — supplier risk scoring with supply-chain-specific signals (industry peer comparison, concentration risk warnings, "similar companies that went bankrupt had this ratio profile" historical pattern matching) that investor tools don't offer.

2. **"Business decision" framing needs to become "business decision" features.** The spec claims to serve procurement managers but ships investor-grade features. Where are the procurement-specific features? Examples: import a supplier list from a CSV, set custom alert thresholds per supplier, see a "supplier risk matrix" grid view, get a "recommendation" (diversify, hold, escalate) not just a score.

3. **FolioLens API overlap.** Both products use FMP + Twelve Data as primary APIs. If both ship, they'll compete for the same 250 FMP calls/day on the free tier and confuse the portfolio story. The spec should acknowledge this and propose how the two products coexist (shared API key budget? distinct positioning?).

4. **Free tier conversion is weak.** 3 watchlist slots + unlimited lookups means the casual user (consultant checking a company before a meeting) never hits a paywall. The upgrade trigger ("you've used all 3 slots") only fires for power users who are already monitoring a portfolio — and those users likely already have a tool. Consider gating PDF exports more aggressively or making the free tier time-limited rather than feature-limited.

5. **Autocomplete coverage gap.** The pre-loaded "S&P 500 + common tickers" list misses the procurement use case entirely. A procurement manager monitoring a mid-cap industrial supplier won't find them in the S&P 500. The spec should support all US-listed tickers (~4,000) or at least explain how non-S&P tickers are handled.

## Verdict Rationale

FirmPulse has a real buyer, solid technical foundations, a clean onboarding flow, and intentional design — but it's fundamentally a "financial ratios dashboard" that competes directly with Simply Wall St, GuruFocus, and free tools that already do this well. The "business decision" positioning is smart marketing but doesn't translate into differentiated product features. The spec needs a rewrite that either (a) builds procurement/supplier-monitoring-specific features that investor tools don't have, or (b) finds a genuinely novel mechanism beyond "weighted ratio score → color badge." The core idea has merit; the execution needs sharper focus on what makes this different from the tools buyers can already use for free.

VERDICT: REWRITE