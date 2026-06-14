// server/src/routes/market.ts
// ─── Market Data API Routes ─────────────────────────────────────────────────
// Unified routes that handle both global (Twelve Data) and Indian (Yahoo Finance) markets.
// These routes do NOT require MongoDB — they only call external APIs and cache results.

import { Router, Request, Response } from "express";
import {
  getQuote,
  getTimeSeries,
  getIndicator,
  searchSymbols,
  getBatchQuotes,
  getRateLimitStatus,
} from "../services/marketData";
import {
  getIndianQuote,
  getBatchIndianQuotes,
  getIndianHistory,
  searchIndianStocks,
  calculateIndicators,
} from "../services/indianMarket";

const router = Router();

// ─── Helper: detect Indian exchange ──────────────────────────────────────────
function isIndian(exchange?: string): boolean {
  if (!exchange) return false;
  const e = exchange.toUpperCase();
  return e === "NSE" || e === "BSE" || e === "XNSE" || e === "XBOM";
}

// ─── Helper: error response ─────────────────────────────────────────────────
function sendError(res: Response, error: any) {
  const msg = error?.message || "Unknown error";
  const status = msg.includes("RATE_LIMIT") ? 429 : 500;
  res.status(status).json({ success: false, message: msg });
}

// ─── GET /api/market/quote ──────────────────────────────────────────────────
// ?symbol=AAPL  or  ?symbol=RELIANCE&exchange=NSE
router.get("/quote", async (req: Request, res: Response) => {
  try {
    const { symbol, exchange } = req.query;
    if (!symbol) {
      res.status(400).json({ success: false, message: "symbol is required" });
      return;
    }

    const sym = String(symbol).toUpperCase();
    const exch = exchange ? String(exchange).toUpperCase() : undefined;

    let data;
    if (isIndian(exch)) {
      data = await getIndianQuote(sym, exch);
    } else {
      data = await getQuote(sym, exch);
    }

    res.json({ success: true, data });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── GET /api/market/quotes ─────────────────────────────────────────────────
// ?symbols=AAPL,MSFT,GOOGL  or  ?symbols=RELIANCE,TCS,INFY&exchange=NSE
router.get("/quotes", async (req: Request, res: Response) => {
  try {
    const { symbols, exchange } = req.query;
    if (!symbols) {
      res.status(400).json({ success: false, message: "symbols is required" });
      return;
    }

    const list = String(symbols)
      .split(",")
      .map((s) => s.trim().toUpperCase());
    const exch = exchange ? String(exchange).toUpperCase() : undefined;

    let data;
    if (isIndian(exch)) {
      data = await getBatchIndianQuotes(list, exch);
    } else {
      data = await getBatchQuotes(list);
    }

    res.json({ success: true, data });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── GET /api/market/timeseries ─────────────────────────────────────────────
// ?symbol=AAPL&interval=1day&outputsize=30
// ?symbol=RELIANCE&exchange=NSE&period=3mo
router.get("/timeseries", async (req: Request, res: Response) => {
  try {
    const { symbol, interval, outputsize, exchange, period } = req.query;
    if (!symbol) {
      res.status(400).json({ success: false, message: "symbol is required" });
      return;
    }

    const sym = String(symbol).toUpperCase();
    const exch = exchange ? String(exchange).toUpperCase() : undefined;

    let data;
    if (isIndian(exch)) {
      data = await getIndianHistory(sym, String(period || "3mo"), exch);
    } else {
      data = await getTimeSeries(
        sym,
        String(interval || "1day"),
        parseInt(String(outputsize || "30")),
        exch
      );
    }

    res.json({ success: true, data });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── GET /api/market/indicator ──────────────────────────────────────────────
// For global stocks: ?name=rsi&symbol=AAPL&interval=1day&time_period=14
// For Indian stocks: ?name=rsi&symbol=RELIANCE&exchange=NSE (calculated locally)
router.get("/indicator", async (req: Request, res: Response) => {
  try {
    const { name, symbol, interval, exchange, ...extras } = req.query;
    if (!name || !symbol) {
      res
        .status(400)
        .json({ success: false, message: "name and symbol are required" });
      return;
    }

    const sym = String(symbol).toUpperCase();
    const exch = exchange ? String(exchange).toUpperCase() : undefined;

    let data;
    if (isIndian(exch)) {
      // For Indian stocks, get history and calculate indicators locally
      const history: any = await getIndianHistory(sym, "3mo", exch);
      const closePrices = (history.values || [])
        .map((v: any) => parseFloat(v.close))
        .filter((v: number) => !isNaN(v));

      data = {
        symbol: sym,
        exchange: exch,
        indicator: String(name),
        ...calculateIndicators(closePrices),
        dataSource: "calculated_from_yahoo_finance",
      };
    } else {
      // For global stocks, use Twelve Data's built-in indicators
      const indicatorParams: Record<string, string> = {};
      for (const [key, value] of Object.entries(extras)) {
        indicatorParams[key] = String(value);
      }
      data = await getIndicator(
        String(name).toLowerCase(),
        sym,
        String(interval || "1day"),
        indicatorParams
      );
    }

    res.json({ success: true, data });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── GET /api/market/search ─────────────────────────────────────────────────
// ?q=apple  or  ?q=reliance&market=INDIA
router.get("/search", async (req: Request, res: Response) => {
  try {
    const { q, market } = req.query;
    if (!q) {
      res.status(400).json({ success: false, message: "q (query) is required" });
      return;
    }

    let data;
    if (String(market).toUpperCase() === "INDIA") {
      data = await searchIndianStocks(String(q));
    } else {
      data = await searchSymbols(String(q));
    }

    res.json({ success: true, data });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── POST /api/market/screener ──────────────────────────────────────────────
// Body: { symbols: ["AAPL","MSFT"], exchange: "NASDAQ",
//         filters: { minPE: 10, maxPE: 30, minChange: 0 } }
router.post("/screener", async (req: Request, res: Response) => {
  try {
    const { symbols, exchange, filters } = req.body;
    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      res
        .status(400)
        .json({ success: false, message: "symbols array is required" });
      return;
    }

    const limited = symbols.slice(0, 8); // respect rate limits
    const exch = exchange ? String(exchange).toUpperCase() : undefined;

    let quoteList: any[];
    if (isIndian(exch)) {
      quoteList = await getBatchIndianQuotes(limited, exch);
    } else {
      const raw = await getBatchQuotes(limited);
      quoteList = Array.isArray(raw) ? raw : raw.symbol ? [raw] : Object.values(raw);
    }

    // Apply filters
    let results = quoteList;
    if (filters) {
      results = quoteList.filter((q: any) => {
        const pe = parseFloat(q.pe) || 0;
        const chg = parseFloat(q.percent_change) || 0;
        const price = parseFloat(q.close) || 0;

        if (filters.minPE && pe < filters.minPE) return false;
        if (filters.maxPE && pe > filters.maxPE) return false;
        if (filters.minChange && chg < filters.minChange) return false;
        if (filters.maxPrice && price > filters.maxPrice) return false;
        if (filters.minPrice && price < filters.minPrice) return false;
        return true;
      });
    }

    res.json({
      success: true,
      data: {
        results,
        total: results.length,
        screened: quoteList.length,
      },
    });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── POST /api/market/basket ────────────────────────────────────────────────
// Body: { strategy: "india_bluechip" | "growth" | "value" | "dividend", budget: 10000 }
router.post("/basket", async (req: Request, res: Response) => {
  try {
    const { strategy, budget = 10000 } = req.body;

    const baskets: Record<string, { symbols: string[]; exchange?: string }> = {
      india_bluechip: {
        symbols: ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "SBIN", "ITC", "LT"],
        exchange: "NSE",
      },
      india_midcap: {
        symbols: ["TATAPOWER", "IRCTC", "POLYCAB", "PERSISTENT", "TRENT", "PVRINOX", "MPHASIS", "COFORGE"],
        exchange: "NSE",
      },
      growth: {
        symbols: ["NVDA", "MSFT", "GOOGL", "AMZN", "META", "TSLA", "AMD", "CRM"],
      },
      value: {
        symbols: ["AAPL", "JNJ", "PG", "KO", "PEP", "WMT", "VZ", "CSCO"],
      },
      dividend: {
        symbols: ["T", "MO", "XOM", "CVX", "ABBV", "PFE", "IBM", "MMM"],
      },
    };

    const selected = baskets[strategy] || baskets.india_bluechip;

    let quoteList: any[];
    if (selected.exchange && isIndian(selected.exchange)) {
      quoteList = await getBatchIndianQuotes(
        selected.symbols,
        selected.exchange
      );
    } else {
      const raw = await getBatchQuotes(selected.symbols);
      quoteList = Array.isArray(raw) ? raw : raw.symbol ? [raw] : Object.values(raw);
    }

    const perStock = budget / quoteList.length;
    const basket = quoteList.map((q: any) => {
      const price = parseFloat(q.close) || 0;
      return {
        symbol: q.symbol || q.name,
        name: q.name,
        price,
        exchange: q.exchange || selected.exchange || "US",
        shares: price > 0 ? Math.floor(perStock / price) : 0,
        allocatedAmount: Math.round(perStock),
        allocationPct: Math.round(100 / quoteList.length),
        change: q.percent_change,
      };
    });

    res.json({
      success: true,
      data: { strategy, budget, basket, stockCount: basket.length },
    });
  } catch (error: any) {
    sendError(res, error);
  }
});

// ─── GET /api/market/status ─────────────────────────────────────────────────
router.get("/status", (_req: Request, res: Response) => {
  res.json({ success: true, data: getRateLimitStatus() });
});

export default router;
