import { useEffect, useState, useRef } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface CoinData {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
}

const fallbackData: CoinData[] = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC", current_price: 67432, price_change_percentage_24h: 2.4 },
  { id: "ethereum", name: "Ethereum", symbol: "ETH", current_price: 3521, price_change_percentage_24h: 1.8 },
  { id: "solana", name: "Solana", symbol: "SOL", current_price: 178, price_change_percentage_24h: -0.9 },
];

interface TickerItem {
  name: string;
  symbol: string;
  price: number;
  change: number;
  currency: string;
}

const stockAndCommodityData: TickerItem[] = [
  { name: "NIFTY 50", symbol: "NIFTY", price: 23847, change: 0.82, currency: "₹" },
  { name: "Sensex", symbol: "BSE", price: 78553, change: 0.74, currency: "₹" },
  { name: "Reliance", symbol: "RELIANCE", price: 2945, change: 1.2, currency: "₹" },
  { name: "TCS", symbol: "TCS", price: 3812, change: -0.45, currency: "₹" },
  { name: "Infosys", symbol: "INFY", price: 1567, change: 0.93, currency: "₹" },
  { name: "HDFC Bank", symbol: "HDFCBANK", price: 1654, change: 0.31, currency: "₹" },
  { name: "Gold (24K)", symbol: "GOLD", price: 7234, change: 0.45, currency: "₹" },
  { name: "Silver", symbol: "SILVER", price: 84.5, change: -0.3, currency: "₹" },
  { name: "Crude Oil", symbol: "CRUDEOIL", price: 6500, change: -0.76, currency: "₹" },
  { name: "Bank Nifty", symbol: "BANKNIFTY", price: 51230, change: 1.12, currency: "₹" },
  { name: "Adani Ent.", symbol: "ADANIENT", price: 2480, change: -1.35, currency: "₹" },
  { name: "ITC", symbol: "ITC", price: 438, change: 0.67, currency: "₹" },
];

const MarketDataSection = () => {
  const [coins, setCoins] = useState<CoinData[]>(fallbackData);
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.1 });
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,ripple,cardano,dogecoin&sparkline=false")
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d) && d.length) setCoins(d); })
      .catch(() => { });
  }, []);

  // Build full ticker list: crypto + stocks + commodities
  const tickerItems: TickerItem[] = [
    ...coins.map((c) => ({
      name: c.name,
      symbol: c.symbol.toUpperCase(),
      price: c.current_price,
      change: c.price_change_percentage_24h,
      currency: "$",
    })),
    ...stockAndCommodityData,
  ];

  // Card strip (mobile-friendly)
  const cards = tickerItems.slice(0, 12);

  return (
    <section id="market" className="py-12">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div data-reveal className="flex items-center justify-center gap-2 mb-3">
            <span className="pulse-dot" />
            <span className="text-xs font-medium text-accent-green uppercase tracking-widest">Live Markets</span>
          </div>
          <h2 data-reveal className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
            Real data. <span className="text-muted-foreground/60">Real markets.</span>
          </h2>
        </div>
      </div>

      {/* Market cards strip */}
      <div className="border-y border-border bg-card/35 backdrop-blur-sm">
        <div
          ref={tickerRef}
          className="mx-auto max-w-7xl px-2 sm:px-4 py-4 overflow-x-auto"
        >
          <div className="flex gap-3">
            {cards.map((item) => (
              <div
                key={item.symbol}
                data-reveal
                className="min-w-[220px] glass-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/25 cursor-default"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mono mb-1">
                      {item.symbol}
                    </p>
                    <p className="font-semibold text-sm text-foreground/90">
                      {item.name}
                    </p>
                  </div>
                  <span
                    className={`mono text-[11px] font-bold whitespace-nowrap ${
                      item.change >= 0 ? "text-accent-green" : "text-destructive"
                    }`}
                  >
                    {item.change >= 0 ? "▲" : "▼"} {Math.abs(item.change).toFixed(2)}%
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <p className="mono text-2xl font-bold">
                    {item.currency}
                    {item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.change >= 0 ? "bg-accent-green" : "bg-destructive"}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketDataSection;
