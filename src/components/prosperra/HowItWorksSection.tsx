import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Smartphone, Cpu, Brain, TrendingUp, CircleDollarSign, Bitcoin, Landmark } from "lucide-react";

const steps = [
  { num: "01", title: "Connect your UPI", desc: "Secure, one-time setup" },
  { num: "02", title: "Pay normally", desc: "Each transaction round-ups automatically" },
  { num: "03", title: "Invest the spare change", desc: "We split it across your selected assets" },
];

const Node = ({ icon: Icon, label, subtext, color, delay = 0, hasBottomPort = false, hasTopPort = false }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9, y: 20 }}
    whileInView={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    viewport={{ once: true }}
    className="relative rounded-[18px] px-4 py-3 min-w-[150px] sm:min-w-[170px] flex flex-col items-center text-center group hover:border-primary/20 transition-all duration-500 shadow-2xl bg-card border border-border"
  >
    <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-2 border border-border ${color} bg-muted/50 shadow-inner group-hover:scale-110 transition-transform duration-500`}>
      <Icon size={14} />
    </div>
    <h4 className="font-display font-bold text-foreground mb-0.5 tracking-tight group-hover:text-primary transition-colors text-[12px] sm:text-[13px]">{label}</h4>
    <div className="text-[10px] text-muted-foreground leading-tight opacity-75 font-medium whitespace-pre-line">
      {subtext.replace(/\\n/g, '\n')}
    </div>

    {/* Port markers */}
    {/* Side Ports (Desktop) */}
    <div className="hidden lg:block absolute -left-1 w-2.5 h-2.5 rounded-full border border-border bg-background z-20 top-1/2 -translate-y-1/2 shadow-sm" />
    <div className="hidden lg:block absolute -right-1 w-2.5 h-2.5 rounded-full border border-border bg-background z-20 top-1/2 -translate-y-1/2 shadow-sm" />

    {/* Top/Bottom Ports (Mobile/Branching) */}
    {(hasTopPort || hasBottomPort) && (
      <>
        {(hasTopPort || true) && (
          <div className="lg:hidden absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-border bg-background z-20 shadow-sm" />
        )}
        {(hasBottomPort || true) && (
          <div className="lg:hidden absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-border bg-background z-20 shadow-sm" />
        )}
      </>
    )}

    {/* Dedicated Bottom Port for AI Allocator Branching (Desktop) */}
    {hasBottomPort && (
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border border-border bg-background z-20 shadow-sm" />
    )}
  </motion.div>
);

const Connector = ({ delay = 0, isVertical = false }: { delay?: number; isVertical?: boolean }) => (
  <div className={`flex items-center justify-center relative overflow-visible ${isVertical ? "w-0.5 h-12 my-2 lg:hidden" : "hidden lg:flex flex-1 h-0.5 mx-0"}`}>
    <div className={`${isVertical ? "w-0.5 h-full" : "w-full h-0.5"} bg-border relative overflow-visible`}>
      <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
        <motion.path
          d={isVertical ? "M 0.5 0 L 0.5 100" : "M 0 0.5 L 100 0.5"}
          vectorEffect="non-scaling-stroke"
          fill="none"
          strokeWidth="1.5"
          stroke="currentColor"
          strokeDasharray="4 4"
          className="text-accent-green/20"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay }}
          viewport={{ once: true }}
        />
      </svg>
      <motion.div
        className="absolute w-1.5 h-1.5 bg-accent-green rounded-full shadow-[0_0_12px_rgba(0,255,163,1)] z-30"
        style={isVertical ? { left: "50%", translateX: "-50%", top: "0%" } : { left: "0%", top: "50%", translateY: "-50%" }}
        animate={isVertical ? { top: ["0%", "100%"] } : { left: ["0%", "100%"] }}
        transition={{
          duration: isVertical ? 2 : 3,
          repeat: Infinity,
          ease: "linear",
          delay: delay
        }}
      />
    </div>
  </div>
);

const HowItWorksSection = () => {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.2 });

  return (
    <section id="how" className="section-padding relative overflow-hidden bg-background">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-[0.05] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '48px 48px' }} />
      </div>

      <div ref={ref} className="mx-auto max-w-7xl relative z-10">
        <div className="text-center mb-20 px-4">
          <h2 data-reveal className="font-display text-4xl sm:text-5xl lg:text-7xl font-bold mb-8 tracking-tighter">
            How it <span className="gradient-text">works</span>
          </h2>
          <p data-reveal className="text-lg sm:text-xl text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
            Set your rules once. Every round-up follows automatically.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-28 px-4">
          {steps.map((s, i) => (
            <div key={s.num} data-reveal className={`glass-card p-8 lg:p-10 group hover:border-primary/20 transition-all duration-500 relative overflow-hidden ${i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
              <div className="absolute top-0 right-0 p-4 opacity-5 mono text-6xl sm:text-8xl font-black font-display">{s.num}</div>
              <span className="mono text-xs sm:text-sm text-accent-green font-bold bg-accent-green/5 px-3 py-1 rounded-full mb-6 inline-block relative z-10 tracking-widest uppercase">Step {s.num}</span>
              <h3 className="font-display text-xl sm:text-2xl font-bold mt-2 mb-4 group-hover:gradient-text transition-all relative z-10 tracking-tight">{s.title}</h3>
              <p className="text-muted-foreground/80 leading-relaxed relative z-10 font-medium text-sm sm:text-base">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Automation flow preview */}
        <div data-reveal className="glass-card p-6 sm:p-8 lg:p-10 relative overflow-hidden mx-4">
          {/* Scanline pattern for tech feel */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 100, 0.06))', backgroundSize: '100% 2px, 3px 100%' }} />

          <p className="text-[10px] mono text-muted-foreground uppercase tracking-[0.4em] mb-6 text-center opacity-50 px-4">
            Round-up automation preview
          </p>

          <div className="flex flex-col lg:flex-row items-center justify-between mt-4 mb-12 relative gap-0">
            <Node
              icon={Smartphone}
              label="UPI payment"
              subtext="₹93 paid\nSwiggy"
              color="text-accent-green"
              delay={0}
              hasBottomPort={true}
            />

            <Connector delay={0.2} />
            <Connector delay={0.2} isVertical={true} />

            <Node
              icon={Cpu}
              label="Round-up engine"
              subtext="₹93 → ₹100\n+₹7 spare change"
              color="text-accent-purple"
              delay={0.4}
              hasTopPort={true}
              hasBottomPort={true}
            />

            <Connector delay={0.6} />
            <Connector delay={0.6} isVertical={true} />

            <div className="relative flex flex-col items-center">
              <Node
                icon={Brain}
                label="Allocation engine"
                subtext="Spare change split"
                color="text-accent-purple"
                delay={0.8}
                hasTopPort={true}
                hasBottomPort={true}
              />

              {/* Allocation pills (simple, scan-friendly) */}
              <div className="mt-3 flex flex-wrap justify-center gap-2 px-2">
                {[
                  { key: "stocks", label: "Stocks", pct: "40%", color: "text-accent-green" },
                  { key: "crypto", label: "Crypto", pct: "35%", color: "text-accent-purple" },
                  { key: "gold", label: "Gold", pct: "25%", color: "text-yellow-300" },
                ].map((x) => (
                  <div
                    key={x.key}
                    className="rounded-full border border-border bg-muted/40 px-3 py-1.5 flex items-center gap-2 transition-all hover:border-primary/25"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${x.color}`} />
                    <span className="mono text-[10px] font-bold tracking-tight text-foreground/90">
                      {x.label} {x.pct}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Connector delay={1.2} />
            <Connector delay={1.2} isVertical={true} />

            <Node
              icon={TrendingUp}
              label="Your dashboard"
              subtext="Portfolio updates"
              color="text-yellow-500"
              delay={1.4}
              hasTopPort={true}
            />
          </div>

          <div className="mt-6 text-center border-t border-border pt-6 px-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              You set the rules once. Each round-up updates the dashboard so you always know what happened.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
