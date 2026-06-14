// server/src/services/marketData.ts
// ─── Twelve Data API Service ─────────────────────────────────────────────────
// Handles US stocks, forex, crypto, and 100+ technical indicators.
// Free plan: 8 credits/min, 800/day. Indian NSE/BSE NOT included on free tier.

import NodeCache from "node-cache";

// ─── Cache ───────────────────────────────────────────────────────────────────
const cache = new NodeCache({ stdTTL: 60, checkperiod: 30 });

const API_KEY = (): string => process.env.TWELVEDATA_API_KEY || "";
const BASE_URL = (): string =>
  process.env.TWELVEDATA_BASE_URL || "https://api.twelvedata.com";

// ─── Rate Limiter (simple token bucket) ──────────────────────────────────────
let creditsUsedThisMinute = 0;
let minuteStart = Date.now();
const MAX_CREDITS = (): number =>
  parseInt(process.env.TWELVEDATA_MAX_PER_MINUTE || "8");

function checkRateLimit(creditsNeeded: number = 1): boolean {
  const now = Date.now();
  if (now - minuteStart >= 60_000) {
    creditsUsedThisMinute = 0;
    minuteStart = now;
  }
  if (creditsUsedThisMinute + creditsNeeded > MAX_CREDITS()) {
    return false;
  }
  creditsUsedThisMinute += creditsNeeded;
  return true;
}

// ─── Generic Twelve Data Fetcher ─────────────────────────────────────────────
async function fetchTwelveData(
  endpoint: string,
  params: Record<string, string>
): Promise<any> {
  const key = API_KEY();
  if (!key) {
    throw new Error(
      "TWELVEDATA_API_KEY is not set. Add it to server/.env to enable global market data."
    );
  }

  const url = new URL(`${BASE_URL()}/${endpoint}`);
  url.searchParams.set("apikey", key);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  // Check cache first
  const cacheKey = `td_${endpoint}_${JSON.stringify(params)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // Check rate limit
  if (!checkRateLimit()) {
    throw new Error(
      "RATE_LIMIT_EXCEEDED: Twelve Data credit limit reached. Please wait ~60 seconds."
    );
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Twelve Data API error: HTTP ${response.status}`);
  }

  const data: any = await response.json();

  // Twelve Data returns { status: "error", message: "..." } on failure
  if (data.status === "error") {
    throw new Error(`Twelve Data: ${data.message}`);
  }

  cache.set(cacheKey, data);
  return data;
}

// ─── Public Methods ──────────────────────────────────────────────────────────

/**
 * Get a real-time price quote.
 * Endpoint: GET /quote — Credits: 1 per symbol
 */
export async function getQuote(symbol: string, exchange?: string) {
  const params: Record<string, string> = { symbol };
  if (exchange) params.exchange = exchange;
  return fetchTwelveData("quote", params);
}

/**
 * Get historical OHLCV time series.
 * Endpoint: GET /time_series — Credits: 1 per symbol
 */
export async function getTimeSeries(
  symbol: string,
  interval: string = "1day",
  outputsize: number = 30,
  exchange?: string
) {
  const params: Record<string, string> = {
    symbol,
    interval,
    outputsize: String(outputsize),
  };
  if (exchange) params.exchange = exchange;

  const cacheKey = `td_ts_${symbol}_${interval}_${outputsize}_${exchange || ""}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const data = await fetchTwelveData("time_series", params);
  cache.set(cacheKey, data, 300); // 5-minute TTL for historical data
  return data;
}

/**
 * Get a technical indicator (RSI, MACD, SMA, EMA, BBANDS, STOCH, ADX, etc.).
 * Endpoint: GET /<indicator_name> — Credits: 1 per symbol
 */
export async function getIndicator(
  indicator: string,
  symbol: string,
  interval: string = "1day",
  extras: Record<string, string> = {}
) {
  const params: Record<string, string> = { symbol, interval, ...extras };

  const cacheKey = `td_ind_${indicator}_${symbol}_${interval}_${JSON.stringify(extras)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const data = await fetchTwelveData(indicator, params);
  cache.set(cacheKey, data, 300);
  return data;
}

/**
 * Search symbols by keyword.
 * Endpoint: GET /symbol_search — Credits: 1
 */
export async function searchSymbols(query: string) {
  return fetchTwelveData("symbol_search", {
    symbol: query,
    outputsize: "10",
  });
}

/**
 * Batch quotes: pass multiple symbols in one call.
 * Endpoint: GET /quote?symbol=AAPL,MSFT — Credits: 1 per symbol
 */
export async function getBatchQuotes(symbols: string[]) {
  return fetchTwelveData("quote", { symbol: symbols.join(",") });
}

// ─── Status ──────────────────────────────────────────────────────────────────
export function getRateLimitStatus() {
  return {
    creditsUsed: creditsUsedThisMinute,
    creditsMax: MAX_CREDITS(),
    resetsInMs: Math.max(0, 60_000 - (Date.now() - minuteStart)),
    apiKeyConfigured: !!API_KEY(),
  };
}
