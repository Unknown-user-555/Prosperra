import { useState, useMemo, useEffect } from "react";
import {
  Search,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Star,
  Filter,
  RefreshCw,
  Wifi,
  WifiOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
} from "recharts";
import { getMarketQuotes, type StockQuote } from "@/lib/api";

// ─── Stock Type ──────────────────────────────────────────────────────────────

interface Stock {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  pe: number;
  marketCap: number; // in crores
  week52High: number;
  week52Low: number;
  sector: string;
  sparkline: number[];
  isLive: boolean;
}

// ─── Fallback Mock Data (used when API is unavailable) ──────────────────────

function makeSparkline(base: number, trend: number): number[] {
  const points: number[] = [];
  let val = base * 0.9;
  for (let i = 0; i < 20; i++) {
    val += (Math.random() - 0.45 + trend * 0.02) * (base * 0.02);
    points.push(Math.max(0, val));
  }
  return points;
}

const STOCK_META: Record<string, { name: string; sector: string }> = {
  RELIANCE: { name: "Reliance Industries", sector: "Oil & Gas" },
  TCS: { name: "Tata Consultancy Services", sector: "IT" },
  HDFCBANK: { name: "HDFC Bank", sector: "Banking" },
  INFY: { name: "Infosys", sector: "IT" },
  ICICIBANK: { name: "ICICI Bank", sector: "Banking" },
  HINDUNILVR: { name: "Hindustan Unilever", sector: "FMCG" },
  SBIN: { name: "State Bank of India", sector: "Banking" },
  BHARTIARTL: { name: "Bharti Airtel", sector: "Telecom" },
  ITC: { name: "ITC Limited", sector: "FMCG" },
  KOTAKBANK: { name: "Kotak Mahindra Bank", sector: "Banking" },
  LT: { name: "Larsen & Toubro", sector: "Infrastructure" },
  AXISBANK: { name: "Axis Bank", sector: "Banking" },
  WIPRO: { name: "Wipro", sector: "IT" },
  ASIANPAINT: { name: "Asian Paints", sector: "Consumer" },
  MARUTI: { name: "Maruti Suzuki", sector: "Auto" },
  TITAN: { name: "Titan Company", sector: "Consumer" },
};

const NSE_TICKERS = Object.keys(STOCK_META);

const MOCK_STOCKS: Stock[] = [
  { ticker: "RELIANCE", name: "Reliance Industries", price: 2934.5, change: 47.2, changePct: 1.64, pe: 28.3, marketCap: 1987500, week52High: 3217, week52Low: 2220, sector: "Oil & Gas", sparkline: makeSparkline(2934, 1), isLive: false },
  { ticker: "TCS", name: "Tata Consultancy Services", price: 4127.8, change: -23.4, changePct: -0.56, pe: 32.1, marketCap: 1512000, week52High: 4592, week52Low: 3311, sector: "IT", sparkline: makeSparkline(4127, -0.5), isLive: false },
  { ticker: "HDFCBANK", name: "HDFC Bank", price: 1689.3, change: 12.7, changePct: 0.76, pe: 19.8, marketCap: 1285000, week52High: 1880, week52Low: 1363, sector: "Banking", sparkline: makeSparkline(1689, 0.8), isLive: false },
  { ticker: "INFY", name: "Infosys", price: 1876.4, change: -8.9, changePct: -0.47, pe: 29.6, marketCap: 778000, week52High: 1987, week52Low: 1358, sector: "IT", sparkline: makeSparkline(1876, -0.3), isLive: false },
  { ticker: "ICICIBANK", name: "ICICI Bank", price: 1234.6, change: 18.3, changePct: 1.5, pe: 17.2, marketCap: 867000, week52High: 1362, week52Low: 929, sector: "Banking", sparkline: makeSparkline(1234, 1.2), isLive: false },
  { ticker: "HINDUNILVR", name: "Hindustan Unilever", price: 2567.9, change: -5.2, changePct: -0.2, pe: 58.7, marketCap: 603000, week52High: 2860, week52Low: 2172, sector: "FMCG", sparkline: makeSparkline(2567, -0.2), isLive: false },
  { ticker: "SBIN", name: "State Bank of India", price: 842.3, change: 14.6, changePct: 1.76, pe: 10.4, marketCap: 752000, week52High: 912, week52Low: 555, sector: "Banking", sparkline: makeSparkline(842, 1.5), isLive: false },
  { ticker: "BHARTIARTL", name: "Bharti Airtel", price: 1678.5, change: 32.1, changePct: 1.95, pe: 76.3, marketCap: 946000, week52High: 1779, week52Low: 1106, sector: "Telecom", sparkline: makeSparkline(1678, 1.8), isLive: false },
  { ticker: "ITC", name: "ITC Limited", price: 467.8, change: 3.2, changePct: 0.69, pe: 27.5, marketCap: 583000, week52High: 528, week52Low: 399, sector: "FMCG", sparkline: makeSparkline(467, 0.5), isLive: false },
  { ticker: "KOTAKBANK", name: "Kotak Mahindra Bank", price: 1923.4, change: -11.8, changePct: -0.61, pe: 22.1, marketCap: 382000, week52High: 2068, week52Low: 1544, sector: "Banking", sparkline: makeSparkline(1923, -0.5), isLive: false },
  { ticker: "LT", name: "Larsen & Toubro", price: 3567.2, change: 45.8, changePct: 1.3, pe: 35.2, marketCap: 489000, week52High: 3927, week52Low: 2928, sector: "Infrastructure", sparkline: makeSparkline(3567, 1.1), isLive: false },
  { ticker: "AXISBANK", name: "Axis Bank", price: 1178.9, change: 9.4, changePct: 0.8, pe: 14.8, marketCap: 364000, week52High: 1340, week52Low: 951, sector: "Banking", sparkline: makeSparkline(1178, 0.7), isLive: false },
  { ticker: "WIPRO", name: "Wipro", price: 567.3, change: -4.1, changePct: -0.72, pe: 24.9, marketCap: 296000, week52High: 598, week52Low: 381, sector: "IT", sparkline: makeSparkline(567, -0.6), isLive: false },
  { ticker: "ASIANPAINT", name: "Asian Paints", price: 2845.6, change: -18.7, changePct: -0.65, pe: 62.4, marketCap: 273000, week52High: 3395, week52Low: 2371, sector: "Consumer", sparkline: makeSparkline(2845, -0.4), isLive: false },
  { ticker: "MARUTI", name: "Maruti Suzuki", price: 12456.3, change: 187.4, changePct: 1.53, pe: 33.8, marketCap: 393000, week52High: 13680, week52Low: 9738, sector: "Auto", sparkline: makeSparkline(12456, 1.3), isLive: false },
  { ticker: "TITAN", name: "Titan Company", price: 3234.7, change: 28.9, changePct: 0.9, pe: 73.2, marketCap: 287000, week52High: 3887, week52Low: 2775, sector: "Consumer", sparkline: makeSparkline(3234, 0.8), isLive: false },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

type SortKey = "ticker" | "price" | "changePct" | "pe" | "marketCap";

const formatMcap = (val: number) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L Cr`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K Cr`;
  return `₹${val.toFixed(0)} Cr`;
};

function mapQuoteToStock(q: StockQuote): Stock {
  const meta = STOCK_META[q.symbol] || { name: q.name || q.symbol, sector: "Other" };
  const price = parseFloat(q.close) || 0;
  const change = parseFloat(q.change) || 0;
  const changePct = parseFloat(q.percent_change) || 0;
  const pe = q.pe ? parseFloat(String(q.pe)) : 0;
  const mcap = q.market_cap ? q.market_cap / 10000000 : 0; // convert to crores
  const w52h = q.fifty_two_week ? parseFloat(q.fifty_two_week.high) : price * 1.15;
  const w52l = q.fifty_two_week ? parseFloat(q.fifty_two_week.low) : price * 0.85;

  return {
    ticker: q.symbol,
    name: meta.name,
    price,
    change,
    changePct,
    pe,
    marketCap: mcap,
    week52High: w52h,
    week52Low: w52l,
    sector: meta.sector,
    sparkline: makeSparkline(price, changePct > 0 ? 1 : -1),
    isLive: true,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

const StockSearch = () => {
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Live data state
  const [stocks, setStocks] = useState<Stock[]>(MOCK_STOCKS);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // ─── Fetch live data ────────────────────────────────────────────────
  const fetchLiveData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMarketQuotes(NSE_TICKERS, "NSE");
      if (res.success && res.data) {
        const quoteArray: StockQuote[] = Array.isArray(res.data)
          ? res.data
          : [res.data];

        if (quoteArray.length > 0) {
          const liveStocks = quoteArray
            .map(mapQuoteToStock)
            .filter((s) => s.price > 0);

          if (liveStocks.length > 0) {
            setStocks(liveStocks);
            setIsLive(true);
            setLastUpdated(new Date());
          }
        }
      }
    } catch (err: any) {
      setError(err.message);
      // Keep showing mock data on error — don't break the UI
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and auto-refresh every 60 seconds
  useEffect(() => {
    fetchLiveData();
    const interval = setInterval(fetchLiveData, 60_000);
    return () => clearInterval(interval);
  }, []);

  // ─── Sort & Filter ─────────────────────────────────────────────────
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sectors = useMemo(
    () => ["All", ...Array.from(new Set(stocks.map((s) => s.sector))).sort()],
    [stocks]
  );

  const filtered = useMemo(() => {
    let list = [...stocks];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.ticker.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q)
      );
    }
    if (sector !== "All") {
      list = list.filter((s) => s.sector === sector);
    }
    list.sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortKey === "ticker") {
        return a.ticker.localeCompare(b.ticker) * mul;
      }
      return ((a[sortKey] as number) - (b[sortKey] as number)) * mul;
    });
    return list;
  }, [stocks, search, sector, sortKey, sortDir]);

  const SortHeader = ({
    label,
    sortKeyVal,
    align = "right",
  }: {
    label: string;
    sortKeyVal: SortKey;
    align?: "left" | "right";
  }) => (
    <th
      className={`px-4 py-3 font-medium cursor-pointer hover:text-foreground transition-colors select-none
        ${align === "right" ? "text-right" : "text-left"}`}
      onClick={() => handleSort(sortKeyVal)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown
          size={12}
          className={sortKey === sortKeyVal ? "text-primary" : "opacity-30"}
        />
      </span>
    </th>
  );

  return (
    <div className="space-y-6">
      {/* ─── Status Bar ─────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="stock-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stocks by name or ticker..."
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-input border border-border text-sm
              focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <select
            id="sector-filter"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="h-10 px-3 rounded-lg bg-input border border-border text-sm text-foreground
              focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Sectors" : s}
              </option>
            ))}
          </select>
        </div>

        {/* Live/Mock indicator + Refresh */}
        <div className="flex items-center gap-3 ml-auto">
          {loading && (
            <Loader2 size={14} className="animate-spin text-primary" />
          )}
          <button
            onClick={fetchLiveData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20
              text-primary text-xs font-medium transition-colors disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              isLive
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-amber-500/15 text-amber-400"
            }`}
          >
            {isLive ? <Wifi size={11} /> : <WifiOff size={11} />}
            {isLive ? "Live · NSE" : "Demo Data"}
          </span>
        </div>
      </div>

      {/* ─── Error Notice ───────────────────────────────────────────── */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          <AlertCircle size={14} />
          <span>
            {error.includes("Unable to reach")
              ? "Backend server not running. Showing demo data."
              : error}
          </span>
        </div>
      )}

      {/* ─── Data source info ───────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span>{filtered.length} stocks</span>
        {isLive && lastUpdated && (
          <>
            <span>•</span>
            <span>
              Updated {lastUpdated.toLocaleTimeString("en-IN")}
            </span>
            <span>•</span>
            <span className="text-amber-400/70">
              ~15 min delayed (Yahoo Finance)
            </span>
          </>
        )}
        {!isLive && (
          <>
            <span>•</span>
            <span>Start the backend server for live NSE data</span>
          </>
        )}
      </div>

      {/* ─── Stock Table ────────────────────────────────────────────── */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground bg-muted/30">
                <th className="text-left px-4 py-3 font-medium w-8"></th>
                <SortHeader label="Ticker" sortKeyVal="ticker" align="left" />
                <th className="text-left px-4 py-3 font-medium">Company</th>
                <th className="text-left px-4 py-3 font-medium">Sector</th>
                <SortHeader label="Price (₹)" sortKeyVal="price" />
                <SortHeader label="Change" sortKeyVal="changePct" />
                <th className="text-center px-4 py-3 font-medium w-[100px]">
                  Trend
                </th>
                <SortHeader label="P/E" sortKeyVal="pe" />
                <SortHeader label="Mkt Cap" sortKeyVal="marketCap" />
                <th className="text-right px-4 py-3 font-medium">52W Range</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stock) => {
                const pctOf52w =
                  stock.week52High !== stock.week52Low
                    ? ((stock.price - stock.week52Low) /
                        (stock.week52High - stock.week52Low)) *
                      100
                    : 50;
                const isUp = stock.changePct >= 0;

                return (
                  <tr
                    key={stock.ticker}
                    className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Star
                        size={14}
                        className="text-muted-foreground/30 hover:text-amber-400 cursor-pointer transition-colors"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-primary">
                          {stock.ticker}
                        </span>
                        {stock.isLive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm max-w-[180px] truncate">
                      {stock.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground">
                        {stock.sector}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium">
                      ₹{stock.price.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs font-medium ${
                          isUp ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp size={12} />
                        ) : (
                          <TrendingDown size={12} />
                        )}
                        {isUp ? "+" : ""}
                        {stock.changePct.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="h-[32px] w-[90px] mx-auto">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={stock.sparkline.map((v, i) => ({ v, i }))}
                          >
                            <defs>
                              <linearGradient
                                id={`spark-${stock.ticker}`}
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="0%"
                                  stopColor={isUp ? "#00FFA3" : "#EF4444"}
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="100%"
                                  stopColor={isUp ? "#00FFA3" : "#EF4444"}
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <Area
                              type="monotone"
                              dataKey="v"
                              stroke={isUp ? "#00FFA3" : "#EF4444"}
                              fill={`url(#spark-${stock.ticker})`}
                              strokeWidth={1.5}
                              dot={false}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {stock.pe > 0 ? stock.pe.toFixed(1) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {stock.marketCap > 0 ? formatMcap(stock.marketCap) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-end gap-1">
                        <div className="w-[80px] h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(0, Math.min(100, pctOf52w))}%`,
                              background:
                                pctOf52w > 70
                                  ? "#00FFA3"
                                  : pctOf52w > 30
                                  ? "#F59E0B"
                                  : "#EF4444",
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {stock.week52Low.toLocaleString("en-IN")} –{" "}
                          {stock.week52High.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-muted-foreground text-sm">
            No stocks match your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default StockSearch;
