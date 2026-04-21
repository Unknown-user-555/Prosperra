import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  Wallet,
  Clock,
  Loader2,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { getDashboard, seedData, type DashboardData } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

const CATEGORY_COLORS: Record<string, string> = {
  food: "#00FFA3",
  transport: "#7C3AED",
  shopping: "#F59E0B",
  bills: "#3B82F6",
  entertainment: "#EC4899",
  other: "#6B7280",
};

const CATEGORY_LABELS: Record<string, string> = {
  food: "Food & Dining",
  transport: "Transport",
  shopping: "Shopping",
  bills: "Bills & Utilities",
  entertainment: "Entertainment",
  other: "Other",
};

const formatCurrency = (val: number) => {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
  return `₹${val.toFixed(0)}`;
};

const Dashboard = () => {
  const { toast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await getDashboard();
      setData(res.data || null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedData();
      toast({ title: "Data seeded!", description: res.message });
      fetchDashboard();
    } catch (error: any) {
      toast({
        title: "Seed failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isEmpty = !data || data.summary.transactionCount === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Sparkles className="h-16 w-16 text-primary/40 mb-6" />
        <h2 className="text-2xl font-display font-bold mb-2">
          No transactions yet
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          Seed demo data to see your dashboard in action, or add transactions
          manually from the Transactions page.
        </p>
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="btn-primary !py-3 !px-8"
        >
          {seeding ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles size={16} />
              Generate 90 Days of Demo Data
            </span>
          )}
        </button>
      </div>
    );
  }

  const { summary, spendingByDay, spendingByCategory, recentTransactions } = data!;

  const summaryCards = [
    {
      label: "Total Spent",
      value: summary.totalSpent,
      icon: Wallet,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      label: "Round-Ups Earned",
      value: summary.totalRoundUps,
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Total Invested",
      value: summary.totalInvested,
      icon: ArrowUpRight,
      color: "text-emerald-400",
      bgColor: "bg-emerald-400/10",
    },
    {
      label: "Pending Round-Ups",
      value: summary.pendingRoundUps,
      icon: Clock,
      color: "text-amber-400",
      bgColor: "bg-amber-400/10",
      sub: `${summary.pendingCount} txns`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top actions */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {summary.transactionCount} transactions tracked
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchDashboard}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg
              border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg
              border border-primary/30 text-primary hover:bg-primary/10 transition-all"
          >
            {seeding ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Re-seed
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="glass-card p-5 flex items-start gap-4"
          >
            <div
              className={`w-10 h-10 rounded-xl ${card.bgColor} flex items-center justify-center shrink-0`}
            >
              <card.icon size={20} className={card.color} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium mb-1">
                {card.label}
              </p>
              <p className="text-xl font-display font-bold tracking-tight">
                {formatCurrency(card.value)}
              </p>
              {card.sub && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {card.sub}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Spending over time */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <IndianRupee size={14} className="text-primary" />
            Daily Spending (30 days)
          </h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendingByDay} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00FFA3" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00FFA3" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="roundGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                  tickFormatter={(d) => {
                    const dt = new Date(d);
                    return `${dt.getDate()}/${dt.getMonth() + 1}`;
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                  tickFormatter={(v) => `₹${v}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(220 25% 10%)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: 12,
                  }}
                  formatter={(val: number, name: string) => [
                    `₹${val.toFixed(0)}`,
                    name === "spent" ? "Spent" : "Round-Ups",
                  ]}
                  labelFormatter={(l) => {
                    const d = new Date(l);
                    return d.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    });
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="spent"
                  stroke="#00FFA3"
                  fill="url(#spendGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="roundUps"
                  stroke="#7C3AED"
                  fill="url(#roundGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-4">Spending by Category</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spendingByCategory}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  strokeWidth={0}
                >
                  {spendingByCategory.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORY_COLORS[entry.category] || "#6B7280"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(220 25% 10%)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: 12,
                  }}
                  formatter={(val: number) => [`₹${val.toFixed(0)}`, "Spent"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {spendingByCategory.map((cat) => (
              <div
                key={cat.category}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      background: CATEGORY_COLORS[cat.category] || "#6B7280",
                    }}
                  />
                  <span className="text-muted-foreground">
                    {CATEGORY_LABELS[cat.category] || cat.category}
                  </span>
                </div>
                <span className="font-mono font-medium">
                  ₹{cat.total.toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions table */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Recent Transactions</h3>
          <a
            href="/transactions"
            className="text-xs text-primary hover:underline"
          >
            View all →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs">
                <th className="text-left pb-3 font-medium">Merchant</th>
                <th className="text-left pb-3 font-medium">Category</th>
                <th className="text-right pb-3 font-medium">Amount</th>
                <th className="text-right pb-3 font-medium">Round-Up</th>
                <th className="text-right pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.map((txn) => (
                <tr
                  key={txn._id}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                >
                  <td className="py-3 font-medium">{txn.merchant}</td>
                  <td className="py-3">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{
                        background: `${CATEGORY_COLORS[txn.category] || "#6B7280"}15`,
                        color: CATEGORY_COLORS[txn.category] || "#6B7280",
                      }}
                    >
                      {txn.category}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono">
                    ₹{txn.amount.toFixed(0)}
                  </td>
                  <td className="py-3 text-right font-mono text-primary">
                    +₹{txn.roundUp.toFixed(0)}
                  </td>
                  <td className="py-3 text-right text-muted-foreground text-xs">
                    {new Date(txn.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
