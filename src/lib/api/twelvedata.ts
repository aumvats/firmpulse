import type { TwelveDataQuote, TwelveDataTimeSeries, TwelveDataTimeSeriesValue } from "@/types/twelvedata";

async function fetchTD<T>(path: string, serverSide = false): Promise<T> {
  if (serverSide) {
    const apiKey = process.env.TWELVE_DATA_API_KEY;
    const separator = path.includes("?") ? "&" : "?";
    const url = `https://api.twelvedata.com/${path}${separator}apikey=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) {
      throw new Error(`Twelve Data error: ${res.status}`);
    }
    const data = await res.json();
    if (data.status === "error") {
      throw new Error(data.message || "Twelve Data error");
    }
    return data as T;
  }

  const res = await fetch(`/api/twelvedata/${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Twelve Data error: ${res.status}`);
  }
  return res.json();
}

export async function getQuote(ticker: string, serverSide = false): Promise<TwelveDataQuote | null> {
  try {
    return await fetchTD<TwelveDataQuote>(`quote?symbol=${ticker}`, serverSide);
  } catch {
    // Stock price data is supplementary — return null if unavailable
    return null;
  }
}

export async function getTimeSeries(ticker: string, serverSide = false): Promise<TwelveDataTimeSeriesValue[]> {
  try {
    const data = await fetchTD<TwelveDataTimeSeries>(
      `time_series?symbol=${ticker}&interval=1day&outputsize=90`,
      serverSide
    );
    return data.values || [];
  } catch {
    // Stock chart is supplementary — return empty array if unavailable
    return [];
  }
}
