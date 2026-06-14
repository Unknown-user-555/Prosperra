import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Zap, Target, Globe, TrendingUp } from "lucide-react";

const features = [
  { icon: Zap, title: "Automated allocation", desc: "Spare change gets invested automatically" },
  { icon: Target, title: "Simple preferences", desc: "Pick an allocation you’re comfortable with" },
  { icon: Globe, title: "Diversification", desc: "Split across stocks, crypto and gold (demo mix)" },
  { icon: TrendingUp, title: "Growth tracking", desc: "See contributions and projections in one place" },
];

const AIEngineSection = () => {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.12 });

  return (
    <section className="section-padding mesh-gradient">
      <div ref={ref} className="mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 data-reveal className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
              Automation that invests <span className="text-accent-green">your spare change.</span>
            </h2>
            <p data-reveal className="text-muted-foreground mb-10 leading-relaxed">
              Properra round-up investing is built around one idea: capture the difference, allocate it into your chosen mix, and show it clearly on your dashboard.
            </p>
            <div className="space-y-5">
              {features.map((f) => (
                <div key={f.title} data-reveal className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-accent-green/10 flex items-center justify-center">
                    <f.icon className="h-5 w-5 text-accent-green" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Growth chart */}
          <div data-reveal className="glass-card p-6 sm:p-8">
            <p className="text-xs text-muted-foreground mb-1">Portfolio Growth Projection</p>
            <p className="font-display text-lg font-semibold mb-6">₹20/day over 10 years</p>
            <svg viewBox="0 0 300 160" className="w-full">
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(157 100% 50%)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="hsl(157 100% 50%)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1="30" y1={20 + i * 40} x2="290" y2={20 + i * 40} stroke="hsl(0 0% 100% / 0.05)" />
              ))}
              {/* Exponential curve */}
              <path
                d="M30,140 Q80,138 120,130 T180,105 T220,70 T260,30 L290,10"
                fill="none"
                stroke="hsl(157 100% 50%)"
                strokeWidth="2.5"
              />
              <path
                d="M30,140 Q80,138 120,130 T180,105 T220,70 T260,30 L290,10 V150 H30Z"
                fill="url(#growthGrad)"
              />
              {/* Labels */}
              <text x="30" y="155" fill="hsl(215 16% 47%)" fontSize="8" fontFamily="JetBrains Mono">Yr 1</text>
              <text x="150" y="155" fill="hsl(215 16% 47%)" fontSize="8" fontFamily="JetBrains Mono">Yr 5</text>
              <text x="270" y="155" fill="hsl(215 16% 47%)" fontSize="8" fontFamily="JetBrains Mono">Yr 10</text>
              <text x="30" y="16" fill="hsl(157 100% 50%)" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">₹1,12,000</text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIEngineSection;
