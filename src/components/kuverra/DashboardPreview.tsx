import { useEffect, useMemo, useRef, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, KeyRound } from "lucide-react";

export type AssetMixItem = { key: string; label: string; pct: number; color: string };
export type RecentTxn = {
  id: string;
  merchant: string;
  paidAmount: number;
  roundedAmount: number;
  spareAmount: number;
};

export type RoundUpFeedConfig = {
  roundTo: number;
  avgTxnAmount: number;
  transactionsPerDay: number;
  sparePerTxnTarget?: number;
  tickMs?: number;
  enabled?: boolean;
};

type DashboardPreviewProps = {
  variant?: "landing" | "onboarding";
  totalInvested: number;
  returnsPct: number;
  assetMix: AssetMixItem[];
  recentTxns?: RecentTxn[];
  todayDelta?: number;
  projectedFutureValue?: number;
  roundUpsCount?: number;
  feedConfig?: RoundUpFeedConfig;
};

const DashboardPreview = ({
  variant = "landing",
  totalInvested,
  returnsPct,
  assetMix,
  recentTxns,
  todayDelta,
  projectedFutureValue,
  roundUpsCount,
  feedConfig,
}: DashboardPreviewProps) => {
  const ref = useScrollReveal<HTMLDivElement>();

  const projectedValue =
    projectedFutureValue ?? Math.round(totalInvested * (1 + returnsPct / 100));
  const returnsLabel = `${returnsPct >= 0 ? "+" : ""}${returnsPct.toFixed(1)}%`;
  const safeAssetMix =
    assetMix.length > 0
      ? assetMix
      : [
          { key: "stocks", label: "Stocks", pct: 100, color: "#00FFA3" },
          { key: "crypto", label: "Crypto", pct: 0, color: "#7C3AED" },
          { key: "gold", label: "Gold", pct: 0, color: "#C9A84C" },
        ];
  const assetsCount = safeAssetMix.length;
  const roundUps30d = roundUpsCount ?? (feedConfig ? Math.max(1, Math.round(feedConfig.transactionsPerDay * 30)) : Math.max(1, todayDelta ? Math.round(todayDelta / 6) : 60));

  const formatINR = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

  const merchants = useMemo(
    () => ["Swiggy", "Ola Auto", "Coffee", "Groceries", "Netflix", "BigBasket", "Dominos", "Zepto"],
    [],
  );

  const splitSpare = (spareAmount: number) => {
    const allocations = safeAssetMix.map((a) => Math.round((spareAmount * a.pct) / 100));
    const sum = allocations.reduce((s, x) => s + x, 0);
    const diff = spareAmount - sum;
    if (allocations.length > 0) allocations[allocations.length - 1] += diff;
    return allocations.map((amount, idx) => ({ ...safeAssetMix[idx], amount }));
  };

  const generateTxn = (seedIndex: number): RecentTxn => {
    const cfg = feedConfig;
    const roundTo = cfg?.roundTo ?? 100;
    const avg = cfg?.avgTxnAmount ?? 180;

    const spareTarget = cfg?.sparePerTxnTarget;
    if (typeof spareTarget === "number") {
      const variedTarget = spareTarget * (0.85 + (seedIndex % 5) * 0.05);
      const spareAmount = Math.max(1, Math.min(roundTo - 1, Math.round(variedTarget)));
      const remainder = roundTo - spareAmount;
      const k = Math.max(1, Math.round(avg / roundTo));
      const paid = k * roundTo + remainder;
      const roundedAmount = paid + spareAmount;
      const merchant = merchants[seedIndex % merchants.length];

      return {
        id: `${seedIndex}-${merchant}-${paid}-${spareAmount}`,
        merchant,
        paidAmount: paid,
        roundedAmount,
        spareAmount,
      };
    }

    // Create a paid amount that is not already a multiple of `roundTo`
    const base = Math.max(1, avg * (0.85 + ((seedIndex % 7) / 10)));
    let paid = Math.max(1, Math.round(base));
    let remainder = paid % roundTo;
    let guard = 0;
    while (remainder === 0 && guard < 5) {
      paid += 1;
      remainder = paid % roundTo;
      guard += 1;
    }
    const spareAmount = remainder === 0 ? 0 : roundTo - remainder;
    const roundedAmount = paid + spareAmount;

    // Ensure spare is visible in the UI (demo friendliness).
    const safeSpare = spareAmount > 0 ? spareAmount : roundTo;
    const safeRounded = paid + safeSpare;

    const merchant = merchants[seedIndex % merchants.length];
    return {
      id: `${seedIndex}-${merchant}-${paid}-${safeSpare}`,
      merchant,
      paidAmount: paid,
      roundedAmount: safeRounded,
      spareAmount: safeSpare,
    };
  };

  const [activity, setActivity] = useState<RecentTxn[]>(() => {
    if (recentTxns && recentTxns.length > 0) return recentTxns;
    // Seed from feed config when available.
    if (feedConfig) {
      return Array.from({ length: 5 }).map((_, i) => generateTxn(i + 1));
    }
    // Safe fallback (no feed config): show nothing rather than lying.
    return [];
  });

  const activitySeedRef = useRef(6);

  useEffect(() => {
    if (recentTxns) setActivity(recentTxns);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recentTxns]);

  useEffect(() => {
    const cfg = feedConfig;
    if (!cfg?.enabled) return;
    const tickMs = cfg.tickMs ?? 3200;
    const intervalId = window.setInterval(() => {
      const next = generateTxn(activitySeedRef.current);
      activitySeedRef.current += 1;
      setActivity((prev) => [next, ...prev].slice(0, 5));
    }, tickMs);

    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedConfig, assetMix]);

  const donutBg = useMemo(() => {
    const total = safeAssetMix.reduce((s, x) => s + x.pct, 0) || 100;
    let acc = 0;
    const parts = safeAssetMix.map((x) => {
      const start = (acc / total) * 100;
      acc += x.pct;
      const end = (acc / total) * 100;
      return `${x.color} ${start}% ${end}%`;
    });
    return `conic-gradient(${parts.join(",")})`;
  }, [safeAssetMix]);

  return (
    <section id="dashboard" className="section-padding overflow-hidden">
      <div
        ref={ref}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24"
      >
        {/* Left Column */}
        <div className="flex-1 max-w-[500px]">
          <h2 data-reveal className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Your personal <span className="gradient-text">dashboard</span>
          </h2>
          <p data-reveal className="text-muted-foreground mb-8 text-lg">
            Everything at a glance. Always in control.
          </p>

          {/* Stat Pills */}
          <div data-reveal className="flex flex-wrap gap-3 mb-10">
            {[
              `${formatINR(totalInvested)} invested`,
              `${returnsLabel} projected`,
              `${roundUps30d} round-ups (30d)`,
              `${assetsCount} assets`,
            ].map((stat) => (
              <div
                key={stat}
                className="font-mono text-[13px] px-4.5 py-2 rounded-full border border-border/70 bg-card/40 text-foreground/80 dark:text-white/70 dark:border-white/10 dark:bg-white/5"
              >
                {stat}
              </div>
            ))}
          </div>

          {/* Trust badges (prototype-accurate) */}
          <div data-reveal className="flex flex-wrap gap-3 mb-8">
            {[
              { icon: Lock, label: "Hashed password login" },
              { icon: KeyRound, label: "Token-based API access" },
              { icon: ShieldCheck, label: "Route protection via auth middleware" },
            ].map((b) => (
              <div
                key={b.label}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/70 bg-card/40 text-foreground/80 dark:text-white/70 dark:border-white/10 dark:bg-white/5 text-[12px] font-mono"
              >
                <b.icon size={14} className="text-accent-green" />
                {b.label}
              </div>
            ))}
          </div>

          {/* Feature Lines */}
          <div data-reveal className="space-y-4">
            {[
              "Round-ups tracked automatically",
              "Allocation preview across your selected mix",
              "Dashboard updates after each round-up",
            ].map((line) => (
              <div key={line} className="flex items-center gap-3 text-muted-foreground/90 dark:text-white/55 text-sm">
                <span className="text-[#00FFA3] text-lg leading-none">✦</span>
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - iPhone Mockup */}
        <div className="flex-shrink-0 relative">
          {/* Emerald glow behind phone */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[520px] pointer-events-none z-0"
            style={{
              background: 'radial-gradient(ellipse, rgba(0,255,163,0.09) 0%, rgba(124,58,237,0.05) 50%, transparent 70%)',
              filter: 'blur(55px)',
              zIndex: 0
            }}
          />

          <motion.div
            initial={{ opacity: 0, x: 50, rotate: 0 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true }}
            animate={{
              y: [0, -14, 0],
              rotate: 0
            }}
            transition={{
              y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
              duration: 1
            }}
            className="relative z-10"
          >
            {/* iPhone 15 Pro Frame */}
            <div
              className="relative w-[280px] rounded-[50px] bg-gradient-to-br from-[#2D2D2D] to-[#1C1C1C] border border-white/10 p-[14px] overflow-visible"
              style={{
                background: 'linear-gradient(145deg, #2d2d2d, #1c1c1c)',
                border: '1px solid rgba(255,255,255,0.13)',
                boxShadow: `
                  0 0 0 1px rgba(0,0,0,0.9),
                  0 0 0 3px rgba(255,255,255,0.04),
                  0 60px 120px rgba(0,0,0,0.8),
                  inset 0 1px 0 rgba(255,255,255,0.1),
                  inset 0 -1px 0 rgba(0,0,0,0.6)
                `
              }}
            >
              {/* Inner screen */}
              <div className="bg-[#0C0F1A] rounded-[38px] overflow-hidden w-full h-full relative border border-black/50">

                {/* Dynamic Island */}
                <div
                  className="w-[118px] h-[34px] rounded-[20px] bg-black mx-auto mt-[10px] flex items-center justify-center gap-2.5 relative z-50 pt-0.5"
                  style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.04)' }}
                >
                  <div className="w-[10px] h-[10px] rounded-full bg-[#111] shadow-[inset_0_0_3px_rgba(0,255,163,0.2)]" /> {/* Camera */}
                  <div className="w-[22px] h-[5px] rounded-[3px] bg-[#111]" /> {/* Mic */}
                </div>

                {/* Status Bar */}
                <div className="flex justify-between items-center px-[18px] pt-[10px] pb-2 text-white/45 font-mono text-[10px]">
                  <span>9:41</span>
                  <div className="flex items-center gap-1.5">
                    <SignalIcon size={10} />
                    <WifiIcon size={10} />
                    <BatteryIcon size={10} />
                  </div>
                </div>

                {/* App Header */}
                <div className="px-[18px] py-2 border-b border-white/5 flex justify-between items-center bg-[#0C0F1A]">
                  <div>
                    <h3 className="font-dm font-bold text-[#00FFA3] text-base leading-tight">Properra</h3>
                    <p className="font-mono text-[8px] text-white/30 uppercase tracking-widest mt-0.5">UPI round-ups</p>
                  </div>
                  <span className="text-white/30 text-xs tracking-widest font-black leading-none pb-1">···</span>
                </div>

                {/* Portfolio Card */}
                <div
                  className="m-3 p-3.5 rounded-2xl border border-[#00FFA3]/10 relative overflow-hidden"
                  style={{ background: 'rgba(0,255,163,0.05)', border: '1px solid rgba(0,255,163,0.1)' }}
                >
                  <p className="font-mono text-[9px] text-white/45 mb-1 uppercase tracking-tight">PROJECTED VALUE</p>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <h4 className="font-mono text-[22px] font-bold leading-tight gradient-text drop-shadow-[0_0_18px_rgba(0,255,163,0.12)]">
                        {projectedValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </h4>
                      <p className="text-[11px] text-[#00FFA3] font-medium">{returnsLabel}</p>
                      <p className="text-[9px] text-white/45 truncate mt-1">
                        Contributed: {formatINR(totalInvested)}
                      </p>
                    </div>
                    {/* Donut Chart (conic-gradient) */}
                    <div
                      className="relative w-[60px] h-[60px] rounded-full"
                      style={{ background: donutBg }}
                    >
                      <div className="absolute inset-[10px] rounded-full bg-[#0C0F1A]" />
                    </div>
                  </div>
                </div>

                {/* Asset Legend */}
                <div className="px-[18px] mb-6 flex justify-between gap-1 text-[8px] font-mono text-white/55 uppercase tracking-tighter">
                  {safeAssetMix.map((a) => (
                    <div key={a.key} className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full" style={{ background: a.color }} />
                      {a.label} {a.pct}%
                    </div>
                  ))}
                </div>

                {/* Transaction list */}
                <p className="px-[18px] mb-3 font-mono text-[9px] text-white/30 uppercase tracking-[0.15em]">
                  RECENT ROUND-UPS
                </p>
                <div className="space-y-0 relative min-h-[190px]">
                  {activity.length === 0 ? (
                    <div className="px-[18px] py-4">
                      <p className="text-white/30 text-[10px] font-mono uppercase tracking-[0.12em]">
                        No round-ups yet
                      </p>
                      <p className="mt-2 text-white/50 text-[12px] leading-relaxed">
                        Your next UPI round-up will appear here.
                      </p>
                    </div>
                  ) : (
                    activity.map((t) => {
                      const allocations = splitSpare(t.spareAmount);
                      const largest =
                        allocations.reduce(
                          (best, x) => (x.amount > best.amount ? x : best),
                          allocations[0] ?? { label: "Asset", amount: 0 },
                        );

                      return (
                        <div
                          key={t.id}
                          className="px-[18px] py-2.5 border-b border-white/5 last:border-0"
                          style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="min-w-0">
                              <p className="text-white/70 text-[12px] font-dm truncate">{t.merchant}</p>
                              <p className="text-[9px] text-white/30 mono mt-0.5 truncate">
                                ₹{t.paidAmount} → ₹{t.roundedAmount}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono text-[12px] text-[#00FFA3] font-bold">+₹{t.spareAmount}</p>
                              <p className="text-[8px] text-white/30 mono mt-0.5 truncate">
                                Invested: {largest?.label} +₹{largest?.amount}
                              </p>
                            </div>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            {allocations.map((a) => (
                              <div key={a.key} className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: a.color }} />
                                <span className="text-[8px] text-white/25 mono">{a.amount}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Physical Buttons */}
              {/* Power - right */}
              <div
                className="absolute -right-1 top-[140px] w-1 h-[72px] rounded-r-[3px]"
                style={{
                  background: 'linear-gradient(to right, #333, #2a2a2a)',
                  boxShadow: 'inset -1px 0 rgba(255,255,255,0.08)'
                }}
              />
              {/* Silent - left */}
              <div className="absolute -left-1 top-[95px] w-1 h-[30px] rounded-l-[3px] bg-gradient-to-l from-[#333] to-[#2A2A2A]" />
              {/* Volume Up - left */}
              <div className="absolute -left-1 top-[140px] w-1 h-[58px] rounded-l-[3px] bg-gradient-to-l from-[#333] to-[#2A2A2A]" />
              {/* Volume Down - left */}
              <div className="absolute -left-1 top-[210px] w-1 h-[58px] rounded-l-[3px] bg-gradient-to-l from-[#333] to-[#2A2A2A]" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// Simple icon components for the status bar
const SignalIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M2 22h20V2z" opacity=".3" /><path d="M17 7L2 22h15z" /></svg>
);
const WifiIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12 21l-12-18h24z" /></svg>
);
const BatteryIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17 6h-3V4H10v2H7c-.55 0-1 .45-1 1v12c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V7c0-.55-.45-1-1-1z" /></svg>
);

export default DashboardPreview;
