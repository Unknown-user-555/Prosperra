import { useEffect, useState, useCallback } from "react";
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
  Plus,
  Filter,
  Zap,
  X,
  Receipt,
} from "lucide-react";
import {
  getDashboard,
  seedData,
  getTransactions,
  createTransaction,
  executeRoundUps,
  type DashboardData,
  type TransactionItem,
} from "@/lib/api";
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

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "food", label: "Food & Dining" },
  { value: "transport", label: "Transport" },
  { value: "shopping", label: "Shopping" },
  { value: "bills", label: "Bills & Utilities" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other" },
];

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

  // Transactions state
  const [txns, setTxns] = useState<TransactionItem[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [txnLoading, setTxnLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [form, setForm] = useState({
    merchant: "",
    category: "food",
    amount: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [submitting, setSubmitting] = useState(false);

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

  const fetchTxns = useCallback(async (page = 1) => {
    setTxnLoading(true);
    try {
      const res = await getTransactions({ page, limit: 20, category });
      if (res.data) {
        setTxns(res.data.transactions);
        setPagination(res.data.pagination);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setTxnLoading(false);
    }
  }, [category]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.merchant || !form.amount) return;
    setSubmitting(true);
    try {
      await createTransaction({
        merchant: form.merchant,
        category: form.category,
        amount: parseFloat(form.amount),
        date: form.date,
      });
      toast({ title: "Transaction added" });
      setShowAdd(false);
      setForm({ merchant: "", category: "food", amount: "", date: new Date().toISOString().split("T")[0] });
      fetchTxns(1);
      fetchDashboard();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleExecute = async () => {
    setExecuting(true);
    try {
      const res = await executeRoundUps();
      toast({ title: "Round-ups invested!", description: res.message });
      fetchTxns(pagination.page);
      fetchDashboard();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setExecuting(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedData();
      toast({ title: "Data seeded!", description: res.message });
      fetchDashboard();
      fetchTxns(1);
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

  useEffect(() => {
    fetchTxns(1);
  }, [fetchTxns]);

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
          manually below.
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

  const { summary, spendingByDay, spendingByCategory } = data!;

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

      {/* Transactions section */}
      <div className="space-y-4">
        {/* Actions bar */}
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-sm font-semibold">Transactions</h3>
          <div className="flex items-center gap-2 ml-2">
            <Filter size={14} className="text-muted-foreground" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 px-3 rounded-lg bg-input border border-border text-sm text-foreground
                focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1" />
          <button
            onClick={handleExecute}
            disabled={executing}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg
              bg-primary/10 text-primary border border-primary/30
              hover:bg-primary/20 transition-all disabled:opacity-50"
          >
            {executing ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Zap size={14} />
            )}
            Invest Round-Ups
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg btn-primary !py-2 !px-4"
          >
            <Plus size={14} />
            Add Transaction
          </button>
        </div>

        {/* Add transaction modal */}
        {showAdd && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => setShowAdd(false)}
          >
            <div
              className="glass-card p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-lg">
                  Add Transaction
                </h3>
                <button
                  onClick={() => setShowAdd(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    Merchant
                  </label>
                  <input
                    value={form.merchant}
                    onChange={(e) => setForm((p) => ({ ...p, merchant: e.target.value }))}
                    placeholder="e.g. Swiggy"
                    className="w-full h-10 rounded-lg bg-input border border-border px-3 text-sm
                      focus:outline-none focus:ring-2 focus:ring-ring/50"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full h-10 rounded-lg bg-input border border-border px-3 text-sm
                        focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      {CATEGORIES.filter((c) => c.value !== "all").map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      value={form.amount}
                      onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                      placeholder="247"
                      className="w-full h-10 rounded-lg bg-input border border-border px-3 text-sm
                        focus:outline-none focus:ring-2 focus:ring-ring/50"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full h-10 rounded-lg bg-input border border-border px-3 text-sm
                      focus:outline-none focus:ring-2 focus:ring-ring/50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full !py-3 text-sm"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    "Add Transaction"
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Transactions table */}
        <div className="glass-card overflow-hidden">
          {txnLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : txns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Receipt className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground text-sm">No transactions found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground bg-muted/30">
                      <th className="text-left px-5 py-3 font-medium">Date</th>
                      <th className="text-left px-5 py-3 font-medium">Merchant</th>
                      <th className="text-left px-5 py-3 font-medium">Category</th>
                      <th className="text-right px-5 py-3 font-medium">Amount</th>
                      <th className="text-right px-5 py-3 font-medium">Round-Up</th>
                      <th className="text-center px-5 py-3 font-medium">Status</th>
                      <th className="text-left px-5 py-3 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {txns.map((txn) => (
                      <tr
                        key={txn._id}
                        className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(txn.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "2-digit",
                          })}
                        </td>
                        <td className="px-5 py-3 font-medium">{txn.merchant}</td>
                        <td className="px-5 py-3">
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
                        <td className="px-5 py-3 text-right font-mono">
                          ₹{txn.amount.toFixed(0)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-primary">
                          +₹{txn.roundUp.toFixed(0)}
                        </td>
                        <td className="px-5 py-3 text-center">
                          {txn.invested ? (
                            <span className="text-xs text-emerald-400">Invested</span>
                          ) : (
                            <span className="text-xs text-amber-400">Pending</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-xs text-muted-foreground capitalize">
                          {txn.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-5 py-3 border-t border-border text-xs text-muted-foreground">
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => fetchTxns(pagination.page - 1)}
                    className="px-3 py-1.5 rounded-md border border-border hover:bg-muted/50
                      disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => fetchTxns(pagination.page + 1)}
                    className="px-3 py-1.5 rounded-md border border-border hover:bg-muted/50
                      disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
