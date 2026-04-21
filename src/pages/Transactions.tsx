import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Filter,
  Loader2,
  ArrowUpDown,
  Zap,
  X,
  Receipt,
} from "lucide-react";
import {
  getTransactions,
  createTransaction,
  executeRoundUps,
  type TransactionItem,
  type PaginatedTransactions,
} from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "food", label: "Food & Dining" },
  { value: "transport", label: "Transport" },
  { value: "shopping", label: "Shopping" },
  { value: "bills", label: "Bills & Utilities" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other" },
];

const CATEGORY_COLORS: Record<string, string> = {
  food: "#00FFA3",
  transport: "#7C3AED",
  shopping: "#F59E0B",
  bills: "#3B82F6",
  entertainment: "#EC4899",
  other: "#6B7280",
};

const Transactions = () => {
  const { toast } = useToast();
  const [txns, setTxns] = useState<TransactionItem[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [executing, setExecuting] = useState(false);

  // Add transaction form
  const [form, setForm] = useState({
    merchant: "",
    category: "food",
    amount: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTxns = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await getTransactions({ page, limit: 20, category });
        if (res.data) {
          setTxns(res.data.transactions);
          setPagination(res.data.pagination);
        }
      } catch (error: any) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [category]
  );

  useEffect(() => {
    fetchTxns(1);
  }, [fetchTxns]);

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
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category filter */}
        <div className="flex items-center gap-2">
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

        {/* Execute round-ups */}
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

        {/* Add transaction */}
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg
            btn-primary !py-2 !px-4"
        >
          <Plus size={14} />
          Add Transaction
        </button>
      </div>

      {/* Add transaction modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowAdd(false)}>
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
                  onChange={(e) =>
                    setForm((p) => ({ ...p, merchant: e.target.value }))
                  }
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
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value }))
                    }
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
                    onChange={(e) =>
                      setForm((p) => ({ ...p, amount: e.target.value }))
                    }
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
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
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
        {loading ? (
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
  );
};

export default Transactions;
