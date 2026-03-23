export interface FMPProfile {
  symbol: string;
  companyName: string;
  currency: string;
  exchange: string;
  exchangeShortName: string;
  price: number;
  mktCap: number;
  industry: string;
  sector: string;
  country: string;
  ceo: string;
  description: string;
  image: string;
  ipoDate: string;
  website: string;
  fullTimeEmployees: string;
}

export interface FMPIncomeStatement {
  date: string;
  symbol: string;
  period: string;
  revenue: number;
  grossProfit: number;
  grossProfitRatio: number;
  netIncome: number;
  netIncomeRatio: number;
  eps: number;
  epsdiluted: number;
  operatingIncome: number;
  operatingIncomeRatio: number;
}

export interface FMPBalanceSheet {
  date: string;
  symbol: string;
  period: string;
  totalDebt: number;
  totalAssets: number;
  cashAndCashEquivalents: number;
  totalStockholdersEquity: number;
  totalCurrentAssets: number;
  totalCurrentLiabilities: number;
}

export interface FMPRatios {
  date: string;
  symbol: string;
  period: string;
  currentRatio: number | null;
  quickRatio: number | null;
  debtEquityRatio: number | null;
  returnOnEquity: number | null;
  netProfitMargin: number | null;
  grossProfitMargin: number | null;
}

export interface FMPKeyMetrics {
  date: string;
  symbol: string;
  period: string;
  revenuePerShare: number | null;
  peRatio: number | null;
  workingCapital: number | null;
  enterpriseValue: number | null;
}

export interface FMPStockListItem {
  symbol: string;
  name: string;
  price: number;
  exchange: string;
  exchangeShortName: string;
  type: string;
}
