// server/src/services/indianMarket.ts
// ─── Yahoo Finance Fallback for Indian NSE/BSE Stocks ────────────────────────
// Twelve Data's free plan does NOT cover Indian markets (requires $29/mo Grow plan).
// Yahoo Finance via `yahoo-finance2` is the best free alternative for a student project.
//
// LIMITATIONS:
//   • Data is delayed ~15-20 minutes (not real-time)
//   • This is an UNOFFICIAL API — it could break if Yahoo changes their site
//   • NOT suitable for production trading apps
//   • Perfect for analysis, screening, and student demos

import YahooFinance from "yahoo-finance2";
import NodeCache from "node-cache";

// v3 requires instantiation
const yahooFinance = new YahooFinance();

const cache = new NodeCache({ stdTTL: 120, checkperiod: 60 });

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Yahoo uses ".NS" for NSE and ".BO" for BSE.
 * e.g. "RELIANCE.NS", "TCS.NS", "INFY.BO"
 */
function toYahooSymbol(ticker: string, exchange: string = "NSE"): string {
  if (ticker.endsWith(".NS") || ticker.endsWith(".BO")) return ticker;
  const suffix = exchange.toUpperCase() === "BSE" ? ".BO" : ".NS";
  return `${ticker}${suffix}`;
}

function periodToDate(period: string): Date {
  const d = new Date();
  switch (period) {
    case "1mo":
      d.setMonth(d.getMonth() - 1);
      break;
    case "3mo":
      d.setMonth(d.getMonth() - 3);
      break;
    case "6mo":
      d.setMonth(d.getMonth() - 6);
      break;
    case "1y":
      d.setFullYear(d.getFullYear() - 1);
      break;
    case "5y":
      d.setFullYear(d.getFullYear() - 5);
      break;
    default:
      d.setMonth(d.getMonth() - 3);
  }
  return d;
}

// ─── Public Methods ──────────────────────────────────────────────────────────

/**
 * Get a live-ish quote for an Indian stock.
 * Data is ~15 min delayed but totally FREE and no API key needed.
 */
export async function getIndianQuote(ticker: string, exchange?: string) {
  const yahooSymbol = toYahooSymbol(ticker, exchange);
  const cacheKey = `in_q_${yahooSymbol}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const q = await yahooFinance.quote(yahooSymbol);
    const result = {
      symbol: ticker,
      exchange: exchange || "NSE",
      name: q.longName || q.shortName || ticker,
      close: String(q.regularMarketPrice ?? 0),
      open: String(q.regularMarketOpen ?? 0),
      high: String(q.regularMarketDayHigh ?? 0),
      low: String(q.regularMarketDayLow ?? 0),
      previous_close: String(q.regularMarketPreviousClose ?? 0),
      change: String(q.regularMarketChange ?? 0),
      percent_change: String(q.regularMarketChangePercent ?? 0),
      volume: String(q.regularMarketVolume ?? 0),
      market_cap: q.marketCap,
      pe: q.trailingPE,
      fifty_two_week: {
        high: String(q.fiftyTwoWeekHigh ?? 0),
        low: String(q.fiftyTwoWeekLow ?? 0),
      },
      currency: q.currency || "INR",
      dataSource: "yahoo_finance",
      delayed: true,
    };
    cache.set(cacheKey, result);
    return result;
  } catch (error: any) {
    throw new Error(`Indian market data error for ${ticker}: ${error.message}`);
  }
}

/**
 * Get multiple Indian stock quotes at once.
 */
export async function getBatchIndianQuotes(
  tickers: string[],
  exchange?: string
) {
  const results = await Promise.allSettled(
    tickers.map((t) => getIndianQuote(t, exchange))
  );

  return results
    .filter((r) => r.status === "fulfilled")
    .map((r) => (r as PromiseFulfilledResult<any>).value);
}

/**
 * Get historical OHLCV data for an Indian stock.
 */
export async function getIndianHistory(
  ticker: string,
  period: string = "3mo",
  exchange?: string
) {
  const yahooSymbol = toYahooSymbol(ticker, exchange);
  const cacheKey = `in_h_${yahooSymbol}_${period}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const raw = await yahooFinance.historical(yahooSymbol, {
      period1: periodToDate(period),
    });

    // Normalize to match Twelve Data time_series format
    const values = raw.map((d: any) => ({
      datetime: d.date?.toISOString().split("T")[0] ?? "",
      open: String(d.open ?? 0),
      high: String(d.high ?? 0),
      low: String(d.low ?? 0),
      close: String(d.close ?? 0),
      volume: String(d.volume ?? 0),
    }));

    const result = {
      meta: {
        symbol: ticker,
        interval: "1day",
        exchange: exchange || "NSE",
        currency: "INR",
        type: "Common Stock",
        dataSource: "yahoo_finance",
      },
      values,
    };

    cache.set(cacheKey, result, 600); // 10-min cache for historical
    return result;
  } catch (error: any) {
    throw new Error(
      `Indian history error for ${ticker}: ${error.message}`
    );
  }
}

/**
 * Search Indian stocks by name or ticker.
 */
export async function searchIndianStocks(query: string) {
  const cacheKey = `in_s_${query.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const result = await yahooFinance.search(query);

    // Filter to Indian exchanges only
    const indianResults = (result.quotes || [])
      .filter(
        (q: any) =>
          q.exchange === "NSI" ||
          q.exchange === "BSE" ||
          q.exchange === "NSE" ||
          q.exchDisp === "NSE" ||
          q.exchDisp === "BSE"
      )
      .map((q: any) => ({
        symbol: (q.symbol || "").replace(".NS", "").replace(".BO", ""),
        name: q.longname || q.shortname || q.symbol,
        exchange: q.exchDisp || (q.exchange === "NSI" ? "NSE" : "BSE"),
        type: q.quoteType || "EQUITY",
      }));

    cache.set(cacheKey, indianResults, 300);
    return indianResults;
  } catch (error: any) {
    throw new Error(`Indian search error: ${error.message}`);
  }
}

/**
 * Calculate basic technical indicators from historical data.
 * (Since Yahoo Finance doesn't provide indicators, we calculate them ourselves.)
 */
export function calculateIndicators(
  closePrices: number[]
): Record<string, any> {
  if (closePrices.length < 14) {
    return { rsi: null, sma20: null, ema12: null, signal: "INSUFFICIENT_DATA" };
  }

  // ─── RSI (14-period) ────────────────────────────────────────────────
  const rsiPeriod = 14;
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= rsiPeriod; i++) {
    const diff = closePrices[i] - closePrices[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / rsiPeriod;
  let avgLoss = losses / rsiPeriod;

  for (let i = rsiPeriod + 1; i < closePrices.length; i++) {
    const diff = closePrices[i] - closePrices[i - 1];
    avgGain = (avgGain * (rsiPeriod - 1) + Math.max(0, diff)) / rsiPeriod;
    avgLoss =
      (avgLoss * (rsiPeriod - 1) + Math.max(0, -diff)) / rsiPeriod;
  }

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  // ─── SMA (20-period) ────────────────────────────────────────────────
  const sma20 =
    closePrices.length >= 20
      ? closePrices.slice(-20).reduce((a, b) => a + b, 0) / 20
      : null;

  // ─── EMA (12-period) ────────────────────────────────────────────────
  const emaPeriod = 12;
  const multiplier = 2 / (emaPeriod + 1);
  let ema = closePrices.slice(0, emaPeriod).reduce((a, b) => a + b, 0) / emaPeriod;
  for (let i = emaPeriod; i < closePrices.length; i++) {
    ema = (closePrices[i] - ema) * multiplier + ema;
  }

  // ─── Simple Signal ──────────────────────────────────────────────────
  const currentPrice = closePrices[closePrices.length - 1];
  let signal = "HOLD";

  if (rsi < 30 && sma20 && currentPrice > sma20) signal = "BUY";
  else if (rsi > 70) signal = "SELL";
  else if (sma20 && currentPrice > sma20 && rsi < 60) signal = "BUY";
  else if (sma20 && currentPrice < sma20 && rsi > 50) signal = "SELL";

  return {
    rsi: parseFloat(rsi.toFixed(2)),
    sma20: sma20 ? parseFloat(sma20.toFixed(2)) : null,
    ema12: parseFloat(ema.toFixed(2)),
    currentPrice: parseFloat(currentPrice.toFixed(2)),
    signal,
  };
}
