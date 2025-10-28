export interface CurrentExchangeRateResponse {
  success: boolean;
  lastUpdatedAt: string;
  fromSymbol: string;
  toSymbol: string;
  exchangeRate: number;
  rateLimitExceeded?: boolean;
}

export interface DailyExchangeRateEntry {
  open: number;
  high: number;
  low: number;
  close: number;
  date: string;
}

export interface DailyExchangeRateResponse {
  success: boolean;
  from: string;
  to: string;
  lastUpdatedAt: string;
  data: DailyExchangeRateEntry[];
  rateLimitExceeded?: boolean;
}
