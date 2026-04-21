// src/hooks/useMarketData.ts
// ─── React hooks for consuming market data from the Prosperra backend ────────

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getMarketQuote,
  searchMarket,
  getMarketIndicator,
  buildBasket,
  type StockQuote,
} from "@/lib/api";

// ─── useStockQuote ──────────────────────────────────────────────────────────
// Fetches a single stock quote and auto-refreshes every 60 seconds.
export function useStockQuote(symbol: string, exchange?: string) {
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getMarketQuote(symbol, exchange);
      if (res.success && res.data) {
        setQuote(res.data);
      } else {
        setError(res.message || "Failed to fetch quote");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol, exchange]);

  useEffect(() => {
    fetchQuote();
    const interval = setInterval(fetchQuote, 60_000);
    return () => clearInterval(interval);
  }, [fetchQuote]);

  return { quote, loading, error, refetch: fetchQuote };
}

// ─── useStockSearch ─────────────────────────────────────────────────────────
// Debounced search across global or Indian stocks.
export function useStockSearch(debounceMs: number = 400) {
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState<"GLOBAL" | "INDIA">("INDIA");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchMarket(
          query,
          market === "INDIA" ? "INDIA" : undefined
        );
        if (res.success && res.data) {
          const list = Array.isArray(res.data)
            ? res.data
            : res.data.data || [];
          setResults(list);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query, market, debounceMs]);

  return { query, setQuery, market, setMarket, results, loading };
}

// ─── useIndicator ───────────────────────────────────────────────────────────
// Fetch a technical indicator for a stock.
export function useIndicator(
  name: string,
  symbol: string,
  exchange?: string,
  interval: string = "1day"
) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!name || !symbol) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    getMarketIndicator(name, symbol, interval, exchange ? { exchange } : {})
      .then((res) => {
        if (!cancelled && res.success) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name, symbol, exchange, interval]);

  return { data, loading, error };
}

// ─── useBasket ──────────────────────────────────────────────────────────────
// Build a curated basket/portfolio based on strategy.
export function useBasket() {
  const [basket, setBasket] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const build = useCallback(
    async (strategy: string, budget: number = 10000) => {
      setLoading(true);
      setError(null);
      try {
        const res = await buildBasket(strategy, budget);
        if (res.success && res.data) {
          setBasket(res.data);
        } else {
          setError(res.message || "Failed to build basket");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { basket, loading, error, build };
}
