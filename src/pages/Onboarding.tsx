import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Shield, Wallet, Zap } from "lucide-react";
import Navbar from "@/components/prosperra/Navbar";
import Footer from "@/components/prosperra/Footer";
import DashboardPreview from "@/components/prosperra/DashboardPreview";
import { useScrollReveal } from "@/hooks/useScrollReveal";

type StepId = "connect" | "rules" | "firstRoundUp";

const DEFAULT_ALLOC = [
  { key: "stocks", label: "Stocks", pct: 45, color: "#00FFA3" },
  { key: "crypto", label: "Crypto", pct: 30, color: "#7C3AED" },
  { key: "gold", label: "Gold", pct: 25, color: "#C9A84C" },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const ref = useScrollReveal<HTMLDivElement>();
  const [step, setStep] = useState<StepId>("connect");

  const [connected, setConnected] = useState(false);
  const [roundUpMode, setRoundUpMode] = useState<"always" | "above">("always");
  const [minTxn, setMinTxn] = useState(50);
  const [dailySpareChange, setDailySpareChange] = useState(20);
  const [assetMix, setAssetMix] = useState(DEFAULT_ALLOC);

  const projected = useMemo(() => {
    // Lightweight projection for the onboarding preview only (not a real investment quote).
    const years = 10;
    const rate = 12;
    const P = dailySpareChange;
    const i = rate / 100 / 365;
    const n = years * 365;
    const fv = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);

    const invested = P * n;
    const growth = fv - invested;
    const investedRounded = Math.round(invested);
    const fvRounded = Math.round(fv);

    // Simulate 6 round-ups over the month based on spare change.
    const roundUpCount = 6;
    const totalThisMonth = Math.round((dailySpareChange / 20) * 42); // stable demo scaling
    return {
      years,
      rate,
      invested: investedRounded,
      futureValue: fvRounded,
      growth: Math.round(growth),
      roundUpCount,
      totalThisMonth,
    };
  }, [dailySpareChange]);

  const feedConfig = useMemo(() => {
    // Demo-only feed config for the dashboard preview.
    const transactionsPerDay = Math.max(3, Math.min(10, Math.round(dailySpareChange / 4)));
    return {
      roundTo: 100,
      avgTxnAmount: 180,
      transactionsPerDay,
      tickMs: 3200,
      enabled: true,
    };
  }, [dailySpareChange]);

  const roundUps30d = Math.round(feedConfig.transactionsPerDay * 30);

  const canContinueFromConnect = connected;
  const canContinueFromRules = dailySpareChange >= 5 && minTxn >= 10;

  const next = () => {
    if (step === "connect") {
      if (!canContinueFromConnect) return;
      setStep("rules");
      return;
    }
    if (step === "rules") {
      if (!canContinueFromRules) return;
      setStep("firstRoundUp");
      return;
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      <div className="pt-24">
        <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
            <div className="flex-1">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                Set up your{" "}
                <span className="gradient-text">
                  UPI round-ups
                </span>
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg mb-8 leading-relaxed">
                This onboarding walks you through how spare change gets invested automatically.
              </p>

              {/* Stepper */}
              <div className="grid sm:grid-cols-3 gap-3 mb-8">
                {[
                  { id: "connect" as const, label: "Connect", icon: <Wallet className="w-4 h-4" /> },
                  { id: "rules" as const, label: "Round-up", icon: <Zap className="w-4 h-4" /> },
                  { id: "firstRoundUp" as const, label: "Preview", icon: <CheckCircle2 className="w-4 h-4" /> },
                ].map((s, idx) => {
                  const isActive = step === s.id;
                  const isDone =
                    (s.id === "connect" && connected) ||
                    (s.id === "rules" && connected) ||
                    (s.id === "firstRoundUp" && step === "firstRoundUp");

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (idx === 0) return setStep("connect");
                        if (idx === 1 && connected) return setStep("rules");
                        if (idx === 2 && connected) return setStep("firstRoundUp");
                      }}
                      className={`text-left rounded-2xl border px-4 py-4 transition-all duration-300 ${
                        isActive
                          ? "border-primary/30 bg-accent-green/5"
                          : isDone
                            ? "border-accent-green/20 bg-accent-green/5"
                            : "border-border bg-card/20 hover:border-border"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`rounded-xl w-10 h-10 flex items-center justify-center border ${
                            isActive ? "border-primary/30 bg-background/40" : "border-white/10 bg-white/5"
                          }`}
                        >
                          {s.icon}
                        </div>
                        <div>
                          <p className="text-[10px] mono uppercase tracking-widest text-muted-foreground mb-1">
                            Step {idx + 1}
                          </p>
                          <p className="font-semibold text-sm">{s.label}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Step Content */}
              {step === "connect" && (
                <div className="glass-card p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold mb-3">Connect your UPI</h2>
                  <p className="text-muted-foreground mb-6">
                    For this onboarding flow, we use a guided connection step so you can review the round-up and allocation experience end-to-end.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <div className="flex items-start gap-3 mb-2">
                        <Shield className="w-5 h-5 text-accent-green" />
                        <div>
                          <p className="font-semibold text-sm">Account-safe onboarding flow</p>
                          <p className="text-xs text-muted-foreground">No sensitive data entry required here.</p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-2">Setup action</p>
                      <p className="font-semibold mb-4 text-sm">Enable round-ups</p>
                      <button
                        type="button"
                        onClick={() => setConnected(true)}
                        className="btn-primary w-full"
                      >
                        {connected ? "Connected" : "Connect round-ups"}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => setConnected(false)}
                      disabled={!connected}
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      className="btn-primary ml-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={next}
                      disabled={!canContinueFromConnect}
                    >
                      Continue
                      <ArrowRight className="ml-2" size={16} />
                    </button>
                  </div>
                </div>
              )}

              {step === "rules" && (
                <div className="glass-card p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold mb-3">Choose round-up rules</h2>
                  <p className="text-muted-foreground mb-6">
                    Pick when spare change should be invested and how you want it allocated.
                  </p>

                  <div className="space-y-6">
                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-3">
                        Round-up trigger
                      </p>
                      <div className="flex flex-wrap gap-3 mb-4">
                        <button
                          type="button"
                          onClick={() => setRoundUpMode("always")}
                          className={`px-4 py-2 rounded-full border transition-all text-sm font-semibold ${
                            roundUpMode === "always"
                              ? "border-primary/30 bg-accent-green/10 text-accent-green"
                              : "border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Always
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoundUpMode("above")}
                          className={`px-4 py-2 rounded-full border transition-all text-sm font-semibold ${
                            roundUpMode === "above"
                              ? "border-primary/30 bg-accent-green/10 text-accent-green"
                              : "border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Only for bigger spends
                        </button>
                      </div>
                      {roundUpMode === "above" && (
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min={10}
                            max={250}
                            value={minTxn}
                            onChange={(e) => setMinTxn(Number(e.target.value))}
                            className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                          />
                          <span className="mono text-sm font-bold min-w-[7rem] text-right">
                            ₹{minTxn}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-3">
                        Expected spare change (daily)
                      </p>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min={5}
                          max={100}
                          value={dailySpareChange}
                          onChange={(e) => setDailySpareChange(Number(e.target.value))}
                          className="flex-1 accent-accent-green h-1.5 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-green"
                        />
                        <span className="mono text-sm font-bold min-w-[7rem] text-right">
                          ₹{dailySpareChange}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-3">
                        Demo calculation uses this daily spare change to update the dashboard preview.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-3">
                        Allocation
                      </p>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {assetMix.map((a) => (
                          <div key={a.key} className="rounded-2xl border border-border bg-card/40 p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold">{a.label}</span>
                              <span className="mono text-xs font-bold text-white/70">{a.pct}%</span>
                            </div>
                            <div className="h-2 w-full mt-3 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${a.pct}%`, background: a.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 text-xs text-muted-foreground">
                        Allocation uses a fixed mix in this version. You can tweak it in the full product.
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => setStep("connect")}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="btn-primary ml-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={next}
                      disabled={!canContinueFromRules}
                    >
                      Preview
                      <ArrowRight className="ml-2" size={16} />
                    </button>
                  </div>
                </div>
              )}

              {step === "firstRoundUp" && (
                <div className="glass-card p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold mb-3">Your first round-up</h2>
                  <p className="text-muted-foreground mb-6">
                    Here’s what your spare change would do after the first couple of UPI transactions.
                  </p>

                  <div className="grid lg:grid-cols-2 gap-6 items-start">
                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                    <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-3">
                        Today’s result
                      </p>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-sm font-semibold">Spare change invested</p>
                          <p className="mono text-3xl font-bold text-accent-green">
                            ₹{Math.round(dailySpareChange * 1.2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Estimated return range</p>
                          <p className="text-sm font-semibold">8% - 15% (illustrative)</p>
                        </div>
                      </div>
                      <div className="h-px bg-border mb-4" />
                      <div className="space-y-2">
                        {assetMix.map((a) => (
                          <div key={a.key} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-3">
                              <span className="w-2 h-2 rounded-full" style={{ background: a.color }} />
                              <span className="text-muted-foreground">{a.label}</span>
                            </div>
                            <span className="mono font-bold text-white/70">
                              {Math.round((dailySpareChange * 1.2 * a.pct) / 100)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-card/40 p-5">
                      <p className="text-xs text-muted-foreground mono uppercase tracking-widest mb-3">
                        Next steps
                      </p>
                      <div className="space-y-3">
                        {[
                          { icon: <Wallet className="w-5 h-5 text-accent-green" />, t: "Keep paying normally", d: "Round-ups apply automatically." },
                          { icon: <Zap className="w-5 h-5 text-accent-purple" />, t: "Stay invested", d: "Your dashboard updates after each round-up." },
                          { icon: <CheckCircle2 className="w-5 h-5 text-yellow-400" />, t: "Track growth", d: "See contributions, allocation and projection." },
                        ].map((x) => (
                          <div key={x.t} className="flex items-start gap-3">
                            {x.icon}
                            <div>
                              <p className="font-semibold text-sm">{x.t}</p>
                              <p className="text-xs text-muted-foreground">{x.d}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6">
                        <button
                          type="button"
                          className="btn-primary w-full"
                          onClick={() => {
                            // Demo-friendly shortcut back to the landing page.
                            navigate("/");
                            // Give the browser a moment to render before scrolling.
                            setTimeout(() => {
                              document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }, 100);
                          }}
                        >
                          View dashboard preview
                          <ArrowRight className="ml-2" size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="w-full lg:w-[420px]">
              <DashboardPreview
                variant="onboarding"
                totalInvested={projected.invested}
                returnsPct={((projected.futureValue - projected.invested) / Math.max(1, projected.invested)) * 100}
                assetMix={assetMix}
                  feedConfig={feedConfig}
                  roundUpsCount={roundUps30d}
              />

              <div className="mt-4 text-xs text-muted-foreground">
                Numbers are illustrative for this prototype.
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Onboarding;

