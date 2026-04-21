import { useEffect, useMemo, useRef, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { AssetMixItem } from "@/components/prosperra/DashboardPreview";

export type CalculatorInputs = {
  daily: number;
  rate: number; // annual %
  years: number;
};

type CalculatorSectionProps = {
  inputs: CalculatorInputs;
  onInputsChange: (next: CalculatorInputs) => void;
  assetMix: AssetMixItem[];
  onAssetMixChange: (mix: AssetMixItem[]) => void;
};

const CalculatorSection = ({
  inputs,
  onInputsChange,
  assetMix,
  onAssetMixChange,
}: CalculatorSectionProps) => {
  const { daily, rate, years } = inputs;
  const ref = useScrollReveal<HTMLDivElement>();
  const navigate = useNavigate();

  const [graphHover, setGraphHover] = useState(false);
  const [graphBoost, setGraphBoost] = useState(false);
  const boostTimerRef = useRef<number | null>(null);
  const graphActive = graphHover || graphBoost;

  const bumpGraph = () => {
    setGraphBoost(true);
    if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
    boostTimerRef.current = window.setTimeout(() => setGraphBoost(false), 650);
  };

  useEffect(() => {
    return () => {
      if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
    };
  }, []);

  const updateInputs = (next: CalculatorInputs) => {
    bumpGraph();
    onInputsChange(next);
  };

  const useAnimatedNumber = (target: number) => {
    const [value, setValue] = useState(target);
    const previousRef = useRef(target);

    useEffect(() => {
      const start = performance.now();
      const from = previousRef.current;
      const to = target;
      const duration = 450;

      if (from === to) return;

      let frameId: number;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(from + (to - from) * eased);
        if (t < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          previousRef.current = to;
        }
      };

      frameId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frameId);
    }, [target]);

    return value;
  };

  const [entryMode, setEntryMode] = useState<"spare" | "spend">("spare");
  const [dailySpendPerDay, setDailySpendPerDay] = useState(700);
  const [avgTxnAmount, setAvgTxnAmount] = useState(190);
  const roundTo = 100; // Demo rule: round each payment to next ₹100

  useEffect(() => {
    if (entryMode !== "spend") return;

    const transactionsPerDay = Math.max(1, Math.min(15, Math.round(dailySpendPerDay / Math.max(1, avgTxnAmount))));
    const remainder = avgTxnAmount % roundTo;
    const sparePerTxn = remainder === 0 ? 0 : roundTo - remainder;
    const dailySpare = Math.round(sparePerTxn * transactionsPerDay);

    if (dailySpare !== daily) {
      onInputsChange({ daily: dailySpare, rate, years });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryMode, dailySpendPerDay, avgTxnAmount]);

  const stocksPct = assetMix.find((a) => a.key === "stocks")?.pct ?? 45;
  const cryptoPct = assetMix.find((a) => a.key === "crypto")?.pct ?? 30;
  const goldPct = Math.max(0, 100 - stocksPct - cryptoPct);

  const updateMix = (nextStocks: number, nextCrypto: number) => {
    const clampedStocks = Math.max(0, Math.min(100, nextStocks));
    const clampedCrypto = Math.max(0, Math.min(100 - clampedStocks, nextCrypto));
    const clampedGold = 100 - clampedStocks - clampedCrypto;

    const next = assetMix.map((a) => {
      if (a.key === "stocks") return { ...a, pct: clampedStocks };
      if (a.key === "crypto") return { ...a, pct: clampedCrypto };
      if (a.key === "gold") return { ...a, pct: clampedGold };
      return a;
    });
    onAssetMixChange(next);
  };

  const transactionsPerDaySpend = Math.max(
    1,
    Math.min(15, Math.round(dailySpendPerDay / Math.max(1, avgTxnAmount))),
  );
  const remainderSpend = avgTxnAmount % roundTo;
  const sparePerTxnSpend = remainderSpend === 0 ? 0 : roundTo - remainderSpend;

  // Monthly compounding on a monthly contribution, using an annuity formula:
  // FV = P * [((1 + r/n)^(n*t) - 1) / (r/n)]
  const calculateFVMonths = (monthlyContribution: number, annualRate: number, months: number) => {
    const r = annualRate / 100;
    const n = 12; // compounding per year
    const t = months / 12;
    if (r === 0) return monthlyContribution * months;
    const i = r / n;
    const factor = (Math.pow(1 + i, n * t) - 1) / i;
    return monthlyContribution * factor;
  };

  const results = useMemo(() => {
    const monthly = daily * 30;
    const totalMonths = years * 12;

    const futureValue = Math.round(calculateFVMonths(monthly, rate, totalMonths));
    const contributed = Math.round(monthly * totalMonths);
    const growth = Math.max(0, futureValue - contributed);
    const returnsPct = contributed > 0 ? (growth / contributed) * 100 : 0;

    const monthFutureValue = Math.round(calculateFVMonths(monthly, rate, 1));
    const monthContributed = Math.round(monthly * 1);
    const monthGrowth = Math.max(0, monthFutureValue - monthContributed);
    const monthReturnsPct = monthContributed > 0 ? (monthGrowth / monthContributed) * 100 : 0;

    // Small milestones for the visual rhythm
    const y1Months = 12;
    const y1 = Math.round(calculateFVMonths(monthly, rate, y1Months));
    const y1Contributed = Math.round(monthly * y1Months);
    const y1Growth = Math.max(0, y1 - y1Contributed);
    const y1ReturnsPct = y1Contributed > 0 ? (y1Growth / y1Contributed) * 100 : 0;
    const y5 = Math.round(calculateFVMonths(monthly, rate, Math.min(5, years) * 12));
    const y10 = Math.round(calculateFVMonths(monthly, rate, Math.min(10, years) * 12));

    return {
      futureValue,
      contributed,
      growth,
      returnsPct,
      monthFutureValue,
      monthContributed,
      monthReturnsPct,
      y1,
      y1ReturnsPct,
      y5,
      y10,
    };
  }, [daily, rate, years]);

  const animatedFuture = useAnimatedNumber(results.futureValue);
  const animatedContributed = useAnimatedNumber(results.contributed);
  const animatedGrowth = useAnimatedNumber(results.growth);

  const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");
  const pctLabel = (n: number) => `${n.toFixed(1)}%`;

  const chartPoints = useMemo(() => {
    const monthly = daily * 30;
    const totalMonths = Math.max(12, years * 12);
    const step = Math.max(1, Math.floor(totalMonths / 72)); // cap number of plotted points

    const points: number[] = [];
    for (let m = 0; m <= totalMonths; m += step) {
      const fv = Math.round(calculateFVMonths(monthly, rate, m));
      points.push(fv);
    }
    return points;
  }, [daily, rate, years]);

  return (
    <section id="calculator" className="section-padding">
      <div ref={ref} className="mx-auto max-w-2xl">
        <div className="text-center mb-12">
          <h2 data-reveal className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 tracking-tight">
            Project your wealth from <span className="gradient-text">UPI round-ups</span>
          </h2>
        </div>

        <div data-reveal className="glass-card p-8 sm:p-10">
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <div className="mb-6">
                <div className="flex gap-3 mb-4 justify-center">
                  <button
                    type="button"
                    onClick={() => setEntryMode("spare")}
                    className={`px-4 py-2 rounded-full border transition-all text-sm font-semibold ${
                      entryMode === "spare"
                        ? "border-primary/30 bg-accent-green/10 text-accent-green"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Daily spare change
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryMode("spend")}
                    className={`px-4 py-2 rounded-full border transition-all text-sm font-semibold ${
                      entryMode === "spend"
                        ? "border-primary/30 bg-accent-green/10 text-accent-green"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Daily UPI spend
                  </button>
                </div>

                {entryMode === "spare" ? (
                  <label className="block">
                    <span className="text-sm text-muted-foreground">Daily spare change</span>
                    <div className="flex items-center gap-4 mt-2">
                      <input
                        type="range"
                        min={5}
                        max={200}
                        value={daily}
                        onChange={(e) => updateInputs({ ...inputs, daily: Number(e.target.value) })}
                        className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                      />
                      <span className="mono text-lg font-bold min-w-[4.5rem] text-right">₹{daily}</span>
                    </div>
                  </label>
                ) : (
                  <div className="space-y-5">
                    <label className="block">
                      <span className="text-sm text-muted-foreground">Daily UPI spend (₹/day)</span>
                      <div className="flex items-center gap-4 mt-2">
                        <input
                          type="range"
                          min={200}
                          max={2500}
                          step={10}
                          value={dailySpendPerDay}
                          onChange={(e) => {
                            bumpGraph();
                            setDailySpendPerDay(Number(e.target.value));
                          }}
                          className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                        />
                        <span className="mono text-lg font-bold min-w-[5.5rem] text-right">
                          ₹{dailySpendPerDay}
                        </span>
                      </div>
                    </label>

                    <label className="block">
                      <span className="text-sm text-muted-foreground">Avg spend per UPI (₹/txn)</span>
                      <div className="flex items-center gap-4 mt-2">
                        <input
                          type="range"
                          min={50}
                          max={500}
                          step={5}
                          value={avgTxnAmount}
                          onChange={(e) => {
                            bumpGraph();
                            setAvgTxnAmount(Number(e.target.value));
                          }}
                          className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                        />
                        <span className="mono text-lg font-bold min-w-[5.5rem] text-right">
                          ₹{avgTxnAmount}
                        </span>
                      </div>
                    </label>

                    <div className="rounded-2xl border border-white/10 bg-card/20 p-4">
                      <p className="text-xs text-muted-foreground">
                        Demo rule: round each payment to the next ₹{roundTo}.
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3">
                        <div>
                          <p className="text-[11px] text-muted-foreground">Est. transactions/day</p>
                          <p className="mono font-bold">{transactionsPerDaySpend}</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-muted-foreground">Est. spare per txn</p>
                          <p className="mono font-bold text-accent-green">{sparePerTxnSpend}</p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Your daily spare change updates below in the projections.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Return rate */}
              <label className="block mb-6">
                <span className="text-sm text-muted-foreground">Expected annual return</span>
                <div className="flex items-center gap-4 mt-2">
                  <input
                    type="range"
                    min={6}
                    max={18}
                    step={0.5}
                    value={rate}
                    onChange={(e) => updateInputs({ ...inputs, rate: Number(e.target.value) })}
                    className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                  />
                  <span className="mono text-lg font-bold min-w-[5.5rem] text-right">{rate.toFixed(1)}%</span>
                </div>
              </label>

              {/* Years */}
              <label className="block mb-6">
                <span className="text-sm text-muted-foreground">Time horizon</span>
                <div className="flex items-center gap-4 mt-2">
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={years}
                    onChange={(e) => updateInputs({ ...inputs, years: Number(e.target.value) })}
                    className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                  />
                  <span className="mono text-lg font-bold min-w-[4.5rem] text-right">{years}y</span>
                </div>
              </label>

              {/* Results */}
              <div className="rounded-2xl border border-white/10 bg-card/30 p-5">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Projected value</p>
                <div className="flex items-end justify-between gap-4">
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mono text-3xl font-bold leading-tight gradient-text ${graphActive ? "drop-shadow-[0_0_18px_rgba(0,255,163,0.18)]" : ""}`}
                  >
                    {formatINR(Math.round(animatedFuture))}
                  </motion.p>
                  <div className="text-right">
                    <p className="mono text-sm font-bold text-accent-green">{pctLabel(results.returnsPct)}</p>
                    <p className="text-xs text-muted-foreground">estimated return</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-card/20 p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Next 30 days</p>
                    <p className="mono text-lg font-bold mt-1">{formatINR(results.monthFutureValue)}</p>
                    <p className="text-[10px] mt-1 text-accent-green mono">{pctLabel(results.monthReturnsPct)}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-card/20 p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">After 1 year</p>
                    <p className="mono text-lg font-bold mt-1">{formatINR(results.y1)}</p>
                    <p className="text-[10px] mt-1 text-accent-green mono">{pctLabel(results.y1ReturnsPct)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:gap-6">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Total contributed</p>
                    <p className="mono font-bold">{formatINR(Math.round(animatedContributed))}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Estimated growth</p>
                    <p className="mono font-bold text-accent-green">+{formatINR(Math.round(animatedGrowth))}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-[10px] text-muted-foreground text-center">
                Indicative projection for demo purposes. Not a guarantee.
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  className="btn-primary flex-1 text-sm"
                  onClick={() => navigate("/signup")}
                >
                  Request demo access <ArrowRight className="ml-2" size={16} />
                </button>
                <a href="#dashboard" className="btn-ghost flex-1 text-sm text-center">
                  View dashboard
                </a>
              </div>
            </div>

            <div>
              {/* Demo allocation (editable) */}
              <div className="rounded-2xl border border-white/10 bg-card/30 p-5 sm:p-6 mb-4">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4">
                  Demo allocation (editable)
                </p>
                <div className="flex flex-wrap gap-3 mb-5">
                  {assetMix.map((a) => (
                    <div
                      key={a.key}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 bg-white/5 transition-all hover:border-primary/25"
                    >
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: a.color }} />
                      <span className="text-[12px] font-mono text-white/70">
                        {a.label} {a.pct}%
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Stocks</span>
                      <span className="mono text-sm font-bold text-white/70">{stocksPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100 - cryptoPct}
                      value={stocksPct}
                      onChange={(e) => updateMix(Number(e.target.value), cryptoPct)}
                      className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Crypto</span>
                      <span className="mono text-sm font-bold text-white/70">{cryptoPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100 - stocksPct}
                      value={cryptoPct}
                      onChange={(e) => updateMix(stocksPct, Number(e.target.value))}
                      className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                    />
                  </div>
                </div>

                <p className="mt-4 text-[12px] text-muted-foreground">
                  Gold adjusts automatically to keep the demo mix at 100%.
                </p>
                <p className="text-[12px] text-muted-foreground">
                  Split: Stocks {stocksPct}% · Crypto {cryptoPct}% · Gold {goldPct}%
                </p>
              </div>

              {/* Milestones */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "1Y", value: results.y1, className: "" },
                  { label: "5Y", value: results.y5, className: "text-accent-green" },
                  { label: "10Y", value: results.y10, className: "gradient-text" },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{m.label}</p>
                    <p className={`mono text-lg font-bold ${m.className}`}>{formatINR(m.value)}</p>
                  </div>
                ))}
              </div>

              {/* Growth chart */}
              <div
                className="rounded-2xl border border-white/10 bg-card/30 p-4 sm:p-5"
                onPointerEnter={() => setGraphHover(true)}
                onPointerLeave={() => setGraphHover(false)}
                onFocus={() => setGraphHover(true)}
                tabIndex={0}
                role="group"
                aria-label="Growth curve chart"
              >
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">
                  Growth curve
                </p>
                <svg viewBox="0 0 520 190" className="w-full h-[140px]">
                  <defs>
                    <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="hsl(var(--accent-green))"
                        stopOpacity="var(--chart-fill-opacity)"
                      />
                      <stop offset="100%" stopColor="hsl(var(--accent-purple))" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="curveStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(var(--accent-green))" />
                      <stop offset="100%" stopColor="hsl(var(--accent-purple))" />
                    </linearGradient>
                  </defs>
                  {/* Grid */}
                  {[0, 1, 2, 3].map((i) => (
                    <line
                      key={i}
                      x1="30"
                      y1={25 + i * 40}
                      x2="490"
                      y2={25 + i * 40}
                      stroke="hsl(var(--foreground) / var(--chart-grid-opacity))"
                    />
                  ))}

                  {(() => {
                    const values = chartPoints;
                    const maxVal = Math.max(...values, 1);
                    const minVal = Math.min(...values, 0);
                    const span = Math.max(1, maxVal - minVal);
                    const padL = 30;
                    const padR = 30;
                    const padT = 25;
                    const padB = 20;
                    const w = 520 - padL - padR;
                    const h = 190 - padT - padB;

                    const pts = values.map((v, idx) => {
                      const x = padL + (idx / Math.max(1, values.length - 1)) * w;
                      const t = (v - minVal) / span;
                      const y = padT + (1 - t) * h;
                      return { x, y };
                    });

                    const d = pts
                      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                      .join(" ");
                    const dArea = `${d} L ${pts[pts.length - 1].x.toFixed(2)} ${(padT + h).toFixed(2)} L ${pts[0].x.toFixed(2)} ${(padT + h).toFixed(2)} Z`;

                    return (
                      <>
                        <path
                          d={dArea}
                          fill="url(#curveGrad)"
                          stroke="none"
                          style={{ opacity: graphActive ? 0.98 : 0.85 }}
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke="url(#curveStroke)"
                          strokeWidth={graphActive ? 4 : 3}
                          strokeLinecap="round"
                          style={{
                            filter: graphActive
                              ? "drop-shadow(0 0 10px rgba(0,255,163,0.25)) drop-shadow(0 0 18px rgba(124,58,237,0.12))"
                              : "drop-shadow(0 0 7px rgba(0,255,163,0.16)) drop-shadow(0 0 12px rgba(124,58,237,0.08))",
                            opacity: graphActive ? 1 : 0.96,
                            transition: "filter 180ms ease, opacity 180ms ease",
                          }}
                        />
                      </>
                    );
                  })()}

                  <text x="35" y="175" fill="hsl(var(--foreground) / var(--chart-label-opacity))" fontSize="11" fontFamily="JetBrains Mono">
                    {Math.min(10, years)}y+
                  </text>
                  <text x="470" y="35" textAnchor="end" fill="hsl(var(--foreground) / var(--chart-label-opacity))" fontSize="11" fontFamily="JetBrains Mono">
                    {formatINR(results.futureValue)}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CalculatorSection;
