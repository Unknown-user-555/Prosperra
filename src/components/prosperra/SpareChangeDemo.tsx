import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Zap,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  Brain,
  Wallet,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  ArrowUpRight,
  CreditCard,
  Wifi,
  Battery,
  Signal,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────── */

interface SimTransaction {
  merchant: string;
  icon: string;
  original: number;
  rounded: number;
  spare: number;
}

interface LiveTransaction extends SimTransaction {
  id: number;
  phase: "payment" | "rounding" | "extracted" | "done";
}

type RiskProfile = "Conservative" | "Balanced" | "Aggressive";
type RiskLevel = "Low" | "Medium" | "High";

interface Allocation {
  bonds: number;
  stocks: number;
  crypto: number;
}

interface Investment {
  id: number;
  amount: number;
  allocation: Allocation;
  timestamp: Date;
}

interface LogEntry {
  id: number;
  message: string;
  type: "info" | "success" | "highlight";
  timestamp: Date;
}

/* ─── Constants ──────────────────────────────────────────────────── */

const TRANSACTION_SEQUENCE: SimTransaction[] = [
  { merchant: "Swiggy", icon: "🍔", original: 93, rounded: 100, spare: 7 },
  { merchant: "Uber", icon: "🚕", original: 247, rounded: 250, spare: 3 },
  { merchant: "Starbucks", icon: "☕", original: 385, rounded: 390, spare: 5 },
  { merchant: "Amazon", icon: "📦", original: 1743, rounded: 1750, spare: 7 },
  { merchant: "Zomato", icon: "🍕", original: 456, rounded: 460, spare: 4 },
  { merchant: "BigBasket", icon: "🛒", original: 812, rounded: 820, spare: 8 },
  { merchant: "Netflix", icon: "🎬", original: 199, rounded: 200, spare: 1 },
  { merchant: "Ola", icon: "🛺", original: 134, rounded: 140, spare: 6 },
  { merchant: "Myntra", icon: "👗", original: 1297, rounded: 1300, spare: 3 },
  { merchant: "BookMyShow", icon: "🎟️", original: 342, rounded: 350, spare: 8 },
  { merchant: "Flipkart", icon: "🛍️", original: 569, rounded: 570, spare: 1 },
  { merchant: "Dunzo", icon: "📬", original: 76, rounded: 80, spare: 4 },
  { merchant: "PhonePe Recharge", icon: "📱", original: 549, rounded: 550, spare: 1 },
  { merchant: "Cred Bill Pay", icon: "💳", original: 2993, rounded: 3000, spare: 7 },
  { merchant: "Rapido", icon: "🏍️", original: 63, rounded: 70, spare: 7 },
];

const RISK_MAP: Record<RiskProfile, RiskLevel> = {
  Conservative: "Low",
  Balanced: "Medium",
  Aggressive: "High",
};

const ALLOCATION_MAP: Record<RiskLevel, Allocation> = {
  Low: { bonds: 70, stocks: 20, crypto: 10 },
  Medium: { bonds: 30, stocks: 50, crypto: 20 },
  High: { bonds: 0, stocks: 60, crypto: 40 },
};

const PIE_COLORS = {
  bonds: "#3B82F6",
  stocks: "#00FFA3",
  crypto: "#7C3AED",
};

const INVESTMENT_THRESHOLD = 100;
const PHASE_DELAY_MS = 1200;
const NEXT_TXN_DELAY_MS = 800;

/* ─── Component ──────────────────────────────────────────────────── */

const SpareChangeDemo = () => {
  /* State */
  const [liveTxns, setLiveTxns] = useState<LiveTransaction[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("Balanced");
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showTrigger, setShowTrigger] = useState(false);
  const [pipelineExpanded, setPipelineExpanded] = useState(true);
  const [screeningAnimating, setScreeningAnimating] = useState(false);
  const [allocationAnimating, setAllocationAnimating] = useState(false);

  /* Refs for interval-safe access */
  const walletRef = useRef(walletBalance);
  walletRef.current = walletBalance;
  const seqIndex = useRef(0);
  const txIdRef = useRef(0);
  const logIdRef = useRef(0);
  const invIdRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Derived */
  const riskLevel = RISK_MAP[riskProfile];
  const allocation = ALLOCATION_MAP[riskLevel];
  const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
  const walletProgress = Math.min((walletBalance / INVESTMENT_THRESHOLD) * 100, 100);

  const pieData = useMemo(() => {
    if (totalInvested === 0) return [];
    return [
      { name: "Bonds", value: allocation.bonds, color: PIE_COLORS.bonds },
      { name: "Stocks", value: allocation.stocks, color: PIE_COLORS.stocks },
      { name: "Crypto", value: allocation.crypto, color: PIE_COLORS.crypto },
    ].filter((d) => d.value > 0);
  }, [allocation, totalInvested]);

  /* Log helper */
  const addLog = useCallback(
    (message: string, type: LogEntry["type"] = "info") => {
      logIdRef.current += 1;
      const id = logIdRef.current;
      setLogs((prev) => [
        { id, message, type, timestamp: new Date() },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  /* Investment trigger */
  const triggerInvestment = useCallback(
    (currentBalance: number, alloc: Allocation) => {
      if (currentBalance < INVESTMENT_THRESHOLD) return;
      const investAmount = INVESTMENT_THRESHOLD;
      const newBalance = currentBalance - investAmount;

      invIdRef.current += 1;
      setInvestments((prev) => [
        { id: invIdRef.current, amount: investAmount, allocation: alloc, timestamp: new Date() },
        ...prev,
      ]);
      setWalletBalance(newBalance);
      setShowTrigger(true);

      // Animate AI panel sync
      setScreeningAnimating(true);
      setTimeout(() => setScreeningAnimating(false), 1500);
      setTimeout(() => {
        setAllocationAnimating(true);
        setTimeout(() => setAllocationAnimating(false), 1200);
      }, 800);

      addLog(`💰 Investment triggered! ₹${investAmount} allocated`, "success");
      addLog(
        `📊 Allocated: ${alloc.bonds}% bonds, ${alloc.stocks}% stocks, ${alloc.crypto}% crypto`,
        "highlight"
      );
      setTimeout(() => setShowTrigger(false), 3500);
    },
    [addLog]
  );

  /* ─── Auto-play transaction loop ─────────────────────────────── */
  const playNextTransaction = useCallback(() => {
    const txn = TRANSACTION_SEQUENCE[seqIndex.current % TRANSACTION_SEQUENCE.length];
    seqIndex.current += 1;
    txIdRef.current += 1;
    const id = txIdRef.current;

    const liveTxn: LiveTransaction = { ...txn, id, phase: "payment" };

    // Phase 1: Payment appears
    setLiveTxns((prev) => [liveTxn, ...prev.slice(0, 5)]);

    // Phase 2: Rounding
    const t1 = setTimeout(() => {
      setLiveTxns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, phase: "rounding" } : t))
      );
    }, PHASE_DELAY_MS);

    // Phase 3: Spare change extracted
    const t2 = setTimeout(() => {
      setLiveTxns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, phase: "extracted" } : t))
      );

      // Update wallet
      const newBalance = walletRef.current + txn.spare;
      setWalletBalance(newBalance);
      walletRef.current = newBalance;

      addLog(`🔄 ${txn.merchant} ₹${txn.original} → ₹${txn.rounded} (+₹${txn.spare})`, "info");

      // Check threshold
      if (newBalance >= INVESTMENT_THRESHOLD) {
        const alloc = ALLOCATION_MAP[RISK_MAP[riskProfile]];
        setTimeout(() => triggerInvestment(walletRef.current, alloc), 600);
      }
    }, PHASE_DELAY_MS * 2);

    // Phase 4: Done
    const t3 = setTimeout(() => {
      setLiveTxns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, phase: "done" } : t))
      );
    }, PHASE_DELAY_MS * 3);

    return [t1, t2, t3];
  }, [addLog, riskProfile, triggerInvestment]);

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const totalCycle = PHASE_DELAY_MS * 3 + NEXT_TXN_DELAY_MS;

    // Initial kick
    timers = playNextTransaction();

    const interval = setInterval(() => {
      timers = playNextTransaction();
    }, totalCycle);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [playNextTransaction]);

  /* Risk change handler */
  const handleRiskChange = useCallback(
    (profile: RiskProfile) => {
      setRiskProfile(profile);
      const level = RISK_MAP[profile];
      const alloc = ALLOCATION_MAP[level];
      addLog(`⚙️ Risk profile → ${profile} (${level} Risk)`, "success");
      addLog(
        `📊 New allocation: ${alloc.bonds}% bonds, ${alloc.stocks}% stocks, ${alloc.crypto}% crypto`,
        "highlight"
      );
    },
    [addLog]
  );

  /* ─── Current time for phone status bar ─────────────────────── */
  const [clockStr, setClockStr] = useState(
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
  useEffect(() => {
    const iv = setInterval(
      () =>
        setClockStr(
          new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        ),
      30000
    );
    return () => clearInterval(iv);
  }, []);

  return (
    <section id="spare-change-demo" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 mesh-gradient pointer-events-none" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-muted/50 text-xs font-mono text-muted-foreground mb-6">
            <Brain className="h-3.5 w-3.5 text-accent-purple" />
            LIVE SIMULATION
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight mb-4">
            Spare Change{" "}
            <span className="gradient-text">AI Engine</span> Demo
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base sm:text-lg">
            Watch real-time UPI payments get rounded up, processed through our AI
            pipeline, and automatically invested — no input needed.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ──── LEFT: Phone + Wallet ──── */}
          <div className="space-y-6 flex flex-col items-center lg:items-start">
            {/* Phone Mockup */}
            <div className="relative mx-auto" style={{ width: 320 }}>
              {/* Phone frame */}
              <div className="rounded-[2.5rem] border-2 border-white/10 bg-gradient-to-b from-[hsl(220,25%,7%)] to-[hsl(220,25%,5%)] p-1.5 shadow-2xl shadow-black/40">
                <div className="rounded-[2rem] overflow-hidden bg-[hsl(220,30%,6%)] relative">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-20" />

                  {/* Status bar */}
                  <div className="relative z-10 flex items-center justify-between px-6 pt-2 pb-1 text-[10px] text-muted-foreground">
                    <span className="font-mono">{clockStr}</span>
                    <div className="flex items-center gap-1.5">
                      <Signal className="h-2.5 w-2.5" />
                      <Wifi className="h-2.5 w-2.5" />
                      <Battery className="h-3 w-3" />
                    </div>
                  </div>

                  {/* App header */}
                  <div className="px-5 pt-3 pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                        style={{ background: "linear-gradient(135deg, #00FFA3, #7C3AED)" }}>
                        <CreditCard className="h-3.5 w-3.5 text-black" />
                      </div>
                      <div>
                        <p className="text-xs font-display font-bold text-foreground">
                          Prosperra Pay
                        </p>
                        <div className="flex items-center gap-1">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75 animate-ping" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-green" />
                          </span>
                          <span className="text-[9px] text-accent-green font-mono">LIVE</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction feed inside phone */}
                  <div className="px-4 py-3 space-y-2 min-h-[340px] max-h-[340px] overflow-hidden">
                    {liveTxns.map((tx) => (
                      <PhoneTransaction key={tx.id} tx={tx} />
                    ))}

                    {liveTxns.length === 0 && (
                      <div className="flex items-center justify-center h-full text-muted-foreground/30 text-xs">
                        Loading transactions...
                      </div>
                    )}
                  </div>

                  {/* Phone bottom bar */}
                  <div className="px-6 py-3 border-t border-white/5 flex items-center justify-between">
                    <div className="text-center flex-1">
                      <Smartphone className="h-4 w-4 mx-auto text-muted-foreground/40" />
                      <span className="text-[8px] text-muted-foreground/40 mt-0.5 block">Pay</span>
                    </div>
                    <div className="text-center flex-1">
                      <TrendingUp className="h-4 w-4 mx-auto text-accent-green" />
                      <span className="text-[8px] text-accent-green mt-0.5 block">Invest</span>
                    </div>
                    <div className="text-center flex-1">
                      <Wallet className="h-4 w-4 mx-auto text-muted-foreground/40" />
                      <span className="text-[8px] text-muted-foreground/40 mt-0.5 block">Wallet</span>
                    </div>
                  </div>

                  {/* Home indicator */}
                  <div className="flex justify-center pb-2">
                    <div className="w-28 h-1 rounded-full bg-white/15" />
                  </div>
                </div>
              </div>

              {/* Phone glow effect */}
              <div className="absolute -inset-4 bg-gradient-to-b from-accent-green/5 via-transparent to-accent-purple/5 rounded-[3rem] blur-2xl pointer-events-none -z-10" />
            </div>

            {/* Spare Change Wallet (outside phone) */}
            <div className="glass-card p-6 w-full max-w-[360px] mx-auto lg:mx-0 lg:max-w-full">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-accent-green" />
                  <h3 className="font-display font-semibold text-lg">Spare Change Wallet</h3>
                </div>
                <span className="font-mono text-2xl font-bold text-accent-green">
                  ₹{walletBalance.toFixed(0)}
                </span>
              </div>

              {/* Progress */}
              <div className="mb-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                  <span>Progress to auto-invest</span>
                  <span>₹{INVESTMENT_THRESHOLD} threshold</span>
                </div>
                <div className="h-3 bg-muted/50 rounded-full overflow-hidden border border-border/50">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${walletProgress}%`,
                      background:
                        walletProgress >= 100
                          ? "linear-gradient(90deg, #00FFA3, #7C3AED)"
                          : "hsl(157 100% 50%)",
                    }}
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {walletBalance >= INVESTMENT_THRESHOLD
                  ? "🎉 Threshold reached! Auto-investing..."
                  : `₹${Math.max(0, INVESTMENT_THRESHOLD - walletBalance).toFixed(0)} more to auto-invest`}
              </p>

              {/* Investment Trigger Flash */}
              {showTrigger && (
                <div className="mt-4 p-4 rounded-xl border border-accent-green/30 bg-accent-green/5 animate-[pulse_1.5s_ease-in-out_2]">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-5 w-5 text-accent-green" />
                    <span className="font-display font-bold text-accent-green">
                      Auto-Investment Triggered!
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ₹{INVESTMENT_THRESHOLD} invested across:
                  </p>
                  <div className="flex gap-3 mt-2 flex-wrap">
                    {allocation.bonds > 0 && (
                      <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {allocation.bonds}% Bonds
                      </span>
                    )}
                    {allocation.stocks > 0 && (
                      <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-accent-green/10 text-accent-green border border-accent-green/20">
                        {allocation.stocks}% Stocks
                      </span>
                    )}
                    {allocation.crypto > 0 && (
                      <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        {allocation.crypto}% Crypto
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Portfolio */}
            <div className="glass-card p-6 w-full max-w-[360px] mx-auto lg:mx-0 lg:max-w-full">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-accent-green" />
                <h3 className="font-display font-semibold text-lg">Portfolio</h3>
              </div>

              {totalInvested === 0 ? (
                <p className="text-muted-foreground/50 text-sm text-center py-6">
                  Waiting for first auto-investment to build your portfolio...
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                      <p className="text-xs text-muted-foreground">Total Invested</p>
                      <p className="font-mono text-xl font-bold text-foreground">₹{totalInvested}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                      <p className="text-xs text-muted-foreground">Investments</p>
                      <p className="font-mono text-xl font-bold text-foreground">{investments.length}</p>
                    </div>
                    <div className="space-y-2">
                      {allocation.bonds > 0 && (
                        <AllocBar label="Bonds" color="#3B82F6" pct={allocation.bonds} />
                      )}
                      <AllocBar label="Stocks" color="#00FFA3" pct={allocation.stocks} />
                      {allocation.crypto > 0 && (
                        <AllocBar label="Crypto" color="#7C3AED" pct={allocation.crypto} />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={70}
                          dataKey="value"
                          stroke="none"
                          animationBegin={0}
                          animationDuration={600}
                        >
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: "hsl(220 25% 8%)",
                            border: "1px solid hsl(0 0% 100% / 0.1)",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                          formatter={(value: number) => [`${value}%`, ""]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ──── RIGHT: AI Panels ──── */}
          <div className="space-y-6">
            {/* AI Decision Engine */}
            <div className="glass-card p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/5 rounded-full blur-3xl pointer-events-none" />

              <button
                onClick={() => setPipelineExpanded(!pipelineExpanded)}
                className="flex items-center justify-between w-full mb-4"
              >
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-accent-purple" />
                  <h3 className="font-display font-semibold text-lg">AI Decision Engine</h3>
                </div>
                {pipelineExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {pipelineExpanded && (
                <div className="space-y-4">
                  {/* Layer 1: Risk */}
                  <div className="p-4 rounded-xl border border-border/50 bg-muted/20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-accent-purple/20 text-accent-purple text-xs font-bold">1</div>
                      <span className="text-sm font-semibold">Risk Profiling</span>
                      <ShieldCheck className="h-4 w-4 text-accent-purple ml-auto" />
                    </div>
                    <select
                      id="risk-profile-select"
                      value={riskProfile}
                      onChange={(e) => handleRiskChange(e.target.value as RiskProfile)}
                      className="w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent-purple/30"
                    >
                      <option value="Conservative">🛡️ Conservative — Low risk</option>
                      <option value="Balanced">⚖️ Balanced — Medium risk</option>
                      <option value="Aggressive">🚀 Aggressive — High risk</option>
                    </select>
                    <div className="mt-2 flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent-green" />
                      <span className="text-xs text-muted-foreground">
                        Classified as{" "}
                        <span className="font-semibold text-foreground">{riskLevel} Risk</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="w-px h-4 bg-gradient-to-b from-accent-purple/40 to-accent-green/40" />
                  </div>

                  {/* Layer 2: Market Screening */}
                  <div className={`p-4 rounded-xl border bg-muted/20 transition-all duration-500 ${
                    screeningAnimating
                      ? "border-accent-green/40 shadow-lg shadow-accent-green/5"
                      : "border-border/50"
                  }`}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-accent-green/20 text-accent-green text-xs font-bold">2</div>
                      <span className="text-sm font-semibold">Market Screening</span>
                      <BarChart3 className="h-4 w-4 text-accent-green ml-auto" />
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/30">
                      <div className="text-center">
                        <p className="font-mono text-lg font-bold text-foreground">120</p>
                        <p className="text-[10px] text-muted-foreground">Total Assets</p>
                      </div>
                      <div className="flex-1 flex items-center gap-1">
                        <div className="flex-1 h-px bg-gradient-to-r from-muted-foreground/30 to-accent-green/50" />
                        <Sparkles className={`h-3.5 w-3.5 text-accent-green transition-transform duration-500 ${screeningAnimating ? "scale-150" : ""}`} />
                        <div className="flex-1 h-px bg-gradient-to-r from-accent-green/50 to-muted-foreground/30" />
                      </div>
                      <div className="text-center">
                        <p className="font-mono text-lg font-bold text-accent-green">12</p>
                        <p className="text-[10px] text-muted-foreground">Selected</p>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Filtered by: {riskLevel} volatility ·{" "}
                      {riskLevel === "Low" ? "stable performance" : riskLevel === "Medium" ? "balanced growth" : "high growth potential"}
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="w-px h-4 bg-gradient-to-b from-accent-green/40 to-accent-purple/40" />
                  </div>

                  {/* Layer 3: Allocation */}
                  <div className={`p-4 rounded-xl border bg-muted/20 transition-all duration-500 ${
                    allocationAnimating
                      ? "border-blue-400/40 shadow-lg shadow-blue-500/5"
                      : "border-border/50"
                  }`}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold">3</div>
                      <span className="text-sm font-semibold">Allocation Engine</span>
                      <TrendingUp className="h-4 w-4 text-blue-400 ml-auto" />
                    </div>
                    <div className="space-y-3">
                      {allocation.bonds > 0 && (
                        <AllocBarFull label="Bonds (Safe)" color="#3B82F6" pct={allocation.bonds} animating={allocationAnimating} />
                      )}
                      <AllocBarFull label="Stocks (Growth)" color="#00FFA3" pct={allocation.stocks} animating={allocationAnimating} />
                      {allocation.crypto > 0 && (
                        <AllocBarFull label="Crypto (Aggressive)" color="#7C3AED" pct={allocation.crypto} animating={allocationAnimating} />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* AI Transparency Log */}
            <div className="glass-card p-6 relative overflow-hidden">
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent-green/5 rounded-full blur-3xl pointer-events-none" />
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="h-5 w-5 text-accent-green" />
                <h3 className="font-display font-semibold text-lg">AI Transparency Log</h3>
                <span className="ml-auto text-xs text-muted-foreground font-mono">{logs.length} entries</span>
              </div>
              <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
                {logs.length === 0 && (
                  <p className="text-muted-foreground/50 text-sm text-center py-8">
                    AI decisions will appear here as transactions process...
                  </p>
                )}
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className={`flex items-start gap-2 p-2.5 rounded-lg text-xs font-mono transition-all ${
                      log.type === "success"
                        ? "bg-accent-green/5 border border-accent-green/15 text-accent-green"
                        : log.type === "highlight"
                        ? "bg-accent-purple/5 border border-accent-purple/15 text-purple-300"
                        : "bg-muted/20 border border-border/30 text-muted-foreground"
                    }`}
                  >
                    <span className="shrink-0 mt-0.5 opacity-50 text-[10px]">
                      {log.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                    </span>
                    <span className="leading-relaxed">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── Sub-components ─────────────────────────────────────────────── */

/** Single transaction inside the phone mockup */
function PhoneTransaction({ tx }: { tx: LiveTransaction }) {
  const phaseStyles: Record<LiveTransaction["phase"], string> = {
    payment: "border-border/30 bg-muted/20",
    rounding: "border-yellow-500/20 bg-yellow-500/5",
    extracted: "border-accent-green/25 bg-accent-green/5",
    done: "border-border/20 bg-muted/10 opacity-60",
  };

  return (
    <div
      className={`p-3 rounded-xl border transition-all duration-500 ${phaseStyles[tx.phase]}`}
      style={{ animation: tx.phase === "payment" ? "fadeSlideIn 0.4s ease-out" : undefined }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg shrink-0">{tx.icon}</span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">{tx.merchant}</p>
            {tx.phase === "payment" && (
              <p className="text-[11px] text-muted-foreground font-mono">
                UPI Payment
              </p>
            )}
            {tx.phase === "rounding" && (
              <p className="text-[11px] text-yellow-400 font-mono">
                ₹{tx.original} → ₹{tx.rounded}
              </p>
            )}
            {(tx.phase === "extracted" || tx.phase === "done") && (
              <p className="text-[11px] text-accent-green font-mono">
                ₹{tx.original} → ₹{tx.rounded}
              </p>
            )}
          </div>
        </div>

        <div className="text-right shrink-0 ml-2">
          {tx.phase === "payment" && (
            <span className="font-mono text-sm font-bold text-foreground">₹{tx.original}</span>
          )}
          {tx.phase === "rounding" && (
            <div>
              <span className="font-mono text-sm font-bold text-yellow-400">₹{tx.rounded}</span>
            </div>
          )}
          {(tx.phase === "extracted" || tx.phase === "done") && (
            <div className="flex flex-col items-end gap-0.5">
              <span className="font-mono text-[11px] text-muted-foreground line-through">₹{tx.original}</span>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-accent-green/15 text-accent-green font-mono text-xs font-bold">
                <ArrowUpRight className="h-3 w-3" />
                +₹{tx.spare}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Simple allocation bar for portfolio section */
function AllocBar({ label, color, pct }: { label: string; color: string; pct: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span style={{ color }}>{label}</span>
        <span className="font-mono text-muted-foreground">{pct}%</span>
      </div>
      <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

/** Allocation bar for AI panel with animation state */
function AllocBarFull({
  label,
  color,
  pct,
  animating,
}: {
  label: string;
  color: string;
  pct: number;
  animating: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium flex items-center gap-1.5" style={{ color }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: color }} />
          {label}
        </span>
        <span className="font-mono text-xs font-bold text-foreground">{pct}%</span>
      </div>
      <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${animating ? "duration-1000" : "duration-500"}`}
          style={{
            width: `${pct}%`,
            background: color,
            boxShadow: animating ? `0 0 12px ${color}40` : "none",
          }}
        />
      </div>
    </div>
  );
}

export default SpareChangeDemo;
