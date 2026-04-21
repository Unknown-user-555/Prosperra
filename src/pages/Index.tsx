import { useMemo, useState } from "react";
import Navbar from "@/components/prosperra/Navbar";
import HeroSection from "@/components/prosperra/HeroSection";
import ProblemSection from "@/components/prosperra/ProblemSection";
import HowItWorksSection from "@/components/prosperra/HowItWorksSection";
import MarketDataSection from "@/components/prosperra/MarketDataSection";
import AIEngineSection from "@/components/prosperra/AIEngineSection";
import CalculatorSection from "@/components/prosperra/CalculatorSection";
import SpareChangeDemo from "@/components/prosperra/SpareChangeDemo";
import SecuritySection from "@/components/prosperra/SecuritySection";
import DashboardPreview from "@/components/prosperra/DashboardPreview";
import SocialProofSection from "@/components/prosperra/SocialProofSection";
import FinalCTASection from "@/components/prosperra/FinalCTASection";
import Footer from "@/components/prosperra/Footer";

const Index = () => {
  const [calcDaily, setCalcDaily] = useState(20);
  const [calcRate, setCalcRate] = useState(12);
  const [calcYears, setCalcYears] = useState(10);
  const [assetMix, setAssetMix] = useState([
    { key: "stocks", label: "Stocks", pct: 45, color: "#00FFA3" },
    { key: "crypto", label: "Crypto", pct: 30, color: "#7C3AED" },
    { key: "gold", label: "Gold", pct: 25, color: "#C9A84C" },
  ]);

  const projection = useMemo(() => {
    const P = calcDaily;
    const i = calcRate / 100 / 365;
    const n = calcYears * 365;
    const futureValue = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const contributed = P * n;
    const growth = Math.max(0, futureValue - contributed);
    const returnsPct = contributed > 0 ? (growth / contributed) * 100 : 0;

    return {
      contributed: Math.round(contributed),
      futureValue: Math.round(futureValue),
      returnsPct,
    };
  }, [calcDaily, calcRate, calcYears]);

  const feedConfig = useMemo(() => {
    // The feed is a demo visualization. It stays in-sync with calculator inputs visually,
    // but it does not claim real UPI integrations.
    const transactionsPerDay = Math.max(3, Math.min(10, Math.round(calcDaily / 4)));
    return {
      roundTo: 100,
      avgTxnAmount: 180,
      transactionsPerDay,
      sparePerTxnTarget: calcDaily / Math.max(1, transactionsPerDay),
      tickMs: 3200,
      enabled: true,
    };
  }, [calcDaily]);

  const roundUps30d = Math.round(feedConfig.transactionsPerDay * 30);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <ProblemSection />
      <MarketDataSection />
      <HowItWorksSection />
      <AIEngineSection />
      <CalculatorSection
        inputs={{ daily: calcDaily, rate: calcRate, years: calcYears }}
        onInputsChange={(next) => {
          setCalcDaily(next.daily);
          setCalcRate(next.rate);
          setCalcYears(next.years);
        }}
        assetMix={assetMix}
        onAssetMixChange={setAssetMix}
      />
      <SpareChangeDemo />
      <SecuritySection />
      <DashboardPreview
        variant="landing"
        totalInvested={projection.contributed}
        returnsPct={projection.returnsPct}
        assetMix={assetMix}
        feedConfig={feedConfig}
        roundUpsCount={roundUps30d}
        projectedFutureValue={projection.futureValue}
      />
      <SocialProofSection />
      <FinalCTASection />
      <Footer />
    </div>
  );
};

export default Index;
