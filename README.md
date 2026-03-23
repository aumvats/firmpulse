# FirmPulse — Supplier Risk Intelligence

Supplier risk intelligence for business teams. Enter a stock ticker — get a risk-scored supplier assessment with actionable recommendations, peer benchmarks, compliance screening, and an exportable PDF brief in under 10 seconds.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in all values:

   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key
   - `FMP_API_KEY` — Financial Modeling Prep API key ([sign up](https://financialmodelingprep.com/))
   - `TWELVE_DATA_API_KEY` — Twelve Data API key ([sign up](https://twelvedata.com/))
   - `OPENSANCTIONS_API_KEY` — OpenSanctions API key ([sign up](https://opensanctions.org/))

3. **Set up Supabase tables**

   Run the SQL schema from `IMPLEMENTATION-PLAN.md` in your Supabase SQL editor. Required tables: `api_cache`, `ticker_index`, `watchlist`, `user_preferences`.

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Spec

See [PROJECT-1774244833-SPEC.md](./PROJECT-1774244833-SPEC.md) for the full product specification.
