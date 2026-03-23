import type { FMPProfile, FMPIncomeStatement, FMPBalanceSheet, FMPRatios, FMPKeyMetrics, FMPStockListItem } from "@/types/fmp";

async function fetchFMP<T>(path: string, serverSide = false): Promise<T> {
  // For server-side, call FMP directly to avoid self-referencing
  if (serverSide) {
    const apiKey = process.env.FMP_API_KEY;
    const separator = path.includes("?") ? "&" : "?";
    const url = `https://financialmodelingprep.com/api/v3/${path}${separator}apikey=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      throw new Error(`FMP error: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    if (Array.isArray(data) && data.length === 0) {
      throw new Error("Ticker not found");
    }
    return data as T;
  }

  const res = await fetch(`/api/fmp/${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `FMP error: ${res.status}`);
  }
  return res.json();
}

export async function getProfile(ticker: string, serverSide = false): Promise<FMPProfile> {
  const data = await fetchFMP<FMPProfile[]>(`profile/${ticker}`, serverSide);
  if (!data[0]) throw new Error("Profile not found");
  return data[0];
}

export async function getIncomeStatements(ticker: string, serverSide = false): Promise<FMPIncomeStatement[]> {
  return fetchFMP<FMPIncomeStatement[]>(`income-statement/${ticker}?period=quarter&limit=8`, serverSide);
}

export async function getBalanceSheet(ticker: string, serverSide = false): Promise<FMPBalanceSheet[]> {
  return fetchFMP<FMPBalanceSheet[]>(`balance-sheet-statement/${ticker}?period=quarter&limit=4`, serverSide);
}

export async function getRatios(ticker: string, serverSide = false): Promise<FMPRatios[]> {
  return fetchFMP<FMPRatios[]>(`ratios/${ticker}?limit=4`, serverSide);
}

export async function getKeyMetrics(ticker: string, serverSide = false): Promise<FMPKeyMetrics[]> {
  return fetchFMP<FMPKeyMetrics[]>(`key-metrics/${ticker}?limit=4`, serverSide);
}

export async function getStockList(serverSide = false): Promise<FMPStockListItem[]> {
  return fetchFMP<FMPStockListItem[]>("stock/list", serverSide);
}
