import { NextRequest, NextResponse } from "next/server";

const FMP_BASE = "https://financialmodelingprep.com/api/v3";

const ALLOWED_PREFIXES = [
  "profile/",
  "income-statement/",
  "balance-sheet-statement/",
  "ratios/",
  "key-metrics/",
  "stock/list",
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "FMP API key not configured" }, { status: 500 });
  }

  const pathStr = path.join("/");

  if (!ALLOWED_PREFIXES.some((p) => pathStr.startsWith(p))) {
    return NextResponse.json({ error: "Endpoint not allowed" }, { status: 403 });
  }
  const searchParams = request.nextUrl.searchParams;
  const url = new URL(`${FMP_BASE}/${pathStr}`);

  searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });
  url.searchParams.set("apikey", apiKey);

  try {
    const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: `FMP API error: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    // FMP returns empty array for invalid tickers
    if (Array.isArray(data) && data.length === 0) {
      return NextResponse.json(
        { error: "Ticker not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("FMP proxy error:", err);
    return NextResponse.json(
      { error: "Failed to fetch from FMP" },
      { status: 502 }
    );
  }
}
