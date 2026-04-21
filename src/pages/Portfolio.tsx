import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Loader2,
  Save,
  TrendingUp,
  Coins,
  Bitcoin,
  BarChart3,
} from "lucide-react";
import {
  getPortfolio,
  updateAllocation,
  type PortfolioData,
} from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

const ASSET_CONFIG = [
  { key: "stocks", label: "Stocks", color: "#00FFA3", icon: TrendingUp },
  { key: "gold", label: "Gold", color: "#F59E0B", icon: Coins },
  { key: "crypto", label: "Crypto", color: "#7C3AED", icon: Bitcoin },
] as const;

const Portfolio = () => {
  const { toast } = useToast();
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alloc, setAlloc] = useState({ stocks: 50, gold: 30, crypto: 20 });
  const [dirty, setDirty] = useState(false);

  const fetchPortfolio = async () => {
    setLoading(true);
    try {
      const res = await getPortfolio();
      if (res.data) {
        setData(res.data);
        setAlloc(res.data.allocation);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleSlider = (key: string, val: number) => {
    setDirty(true);
    const others = ASSET_CONFIG.filter((a) => a.key !== key);
    const remaining = 100 - val;
    const otherTotal = others.reduce(
      (s, o) => s + (alloc as any)[o.key],
      0
    );

    const newAlloc = { ...alloc, [key]: val };
    if (otherTotal > 0) {
      others.forEach((o) => {
        (newAlloc as any)[o.key] = Math.round(
          ((alloc as any)[o.key] / otherTotal) * remaining
        );
      });
      // Fix rounding
      const sum = Object.values(newAlloc).reduce((s, v) => s + v, 0);
      if (sum !== 100) {
        const firstOther = others[0].key;
        (newAlloc as any)[firstOther] += 100 - sum;
      }
    } else {
      // Distribute equally
      const each = Math.floor(remaining / others.length);
      others.forEach((o) => ((newAlloc as any)[o.key] = each));
      (newAlloc as any)[others[0].key] += remaining - each * others.length;
    }
    setAlloc(newAlloc);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAllocation(alloc);
      toast({ title: "Allocation saved!" });
      setDirty(false);
      fetchPortfolio();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pieData = ASSET_CONFIG.map((a) => ({
    name: a.label,
    value: alloc[a.key],
    color: a.color,
  }));

  const portfolio = data?.portfolio || {
    totalInvested: 0,
    stocksInvested: 0,
    goldInvested: 0,
    cryptoInvested: 0,
  };

  const assetBreakdown = [
    { label: "Stocks", value: portfolio.stocksInvested, color: "#00FFA3" },
    { label: "Gold", value: portfolio.goldInvested, color: "#F59E0B" },
    { label: "Crypto", value: portfolio.cryptoInvested, color: "#7C3AED" },
  ];

  return (
    <div className="space-y-6">
      {/* Top summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {assetBreakdown.map((asset) => (
          <div key={asset.label} className="glass-card p-5">
            <p className="text-xs text-muted-foreground mb-1">{asset.label} Invested</p>
            <p
              className="text-2xl font-display font-bold"
              style={{ color: asset.color }}
            >
              ₹{asset.value.toFixed(0)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Allocation panel */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
            <BarChart3 size={14} className="text-primary" />
            Investment Allocation
          </h3>

          <div className="flex items-center gap-8">
            {/* Donut chart */}
            <div className="w-[160px] h-[160px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={72}
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(220 25% 10%)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      fontSize: 12,
                    }}
                    formatter={(val: number) => [`${val}%`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Sliders */}
            <div className="flex-1 space-y-5">
              {ASSET_CONFIG.map((asset) => (
                <div key={asset.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: asset.color }}
                      />
                      <span className="font-medium">{asset.label}</span>
                    </div>
                    <span
                      className="font-mono font-bold text-sm"
                      style={{ color: asset.color }}
                    >
                      {alloc[asset.key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={alloc[asset.key]}
                    onChange={(e) =>
                      handleSlider(asset.key, parseInt(e.target.value))
                    }
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, ${asset.color} 0%, ${asset.color} ${alloc[asset.key]}%, rgba(255,255,255,0.1) ${alloc[asset.key]}%, rgba(255,255,255,0.1) 100%)`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {dirty && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary w-full !py-3 text-sm mt-6"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin mx-auto" />
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Save size={14} />
                  Save Allocation
                </span>
              )}
            </button>
          )}
        </div>

        {/* Investment history */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={14} className="text-primary" />
            Investment History
          </h3>

          {(!data?.history || data.history.length === 0) ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <p>No investments yet.</p>
              <p className="text-xs mt-1">
                Execute round-ups from the Transactions page to invest.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[350px] overflow-y-auto">
              {data!.history.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50"
                >
                  <div>
                    <p className="text-sm font-medium">
                      ₹{batch.totalAmount.toFixed(0)} invested
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {batch.transactionCount} txns •{" "}
                      {new Date(batch.investedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span style={{ color: "#00FFA3" }}>
                      S:{batch.allocation.stocks}%
                    </span>
                    <span style={{ color: "#F59E0B" }}>
                      G:{batch.allocation.gold}%
                    </span>
                    <span style={{ color: "#7C3AED" }}>
                      C:{batch.allocation.crypto}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Invested</span>
              <span className="font-display font-bold text-lg text-primary">
                ₹{portfolio.totalInvested.toFixed(0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
