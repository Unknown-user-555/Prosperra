import { useScrollReveal } from "@/hooks/useScrollReveal";
import { History, TrendingDown, ShieldCheck, Coins } from "lucide-react";
import TypingEffect from "./TypingEffect";

const problems = [
  { icon: History, text: "Savings don’t turn into investing", color: "text-blue-400" },
  { icon: TrendingDown, text: "Market noise makes decisions hard", color: "text-red-400" },
  { icon: ShieldCheck, text: "Trust matters when money moves", color: "text-emerald-400" },
  { icon: Coins, text: "Most plans require big starting capital", color: "text-amber-400" },
];

const ProblemSection = () => {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.12 });

  return (
    <section className="section-padding">
      <div ref={ref} className="mx-auto max-w-4xl text-center">
        <h2 data-reveal className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-16 leading-[1.1] tracking-tight">
          Saving is easy.{" "}
          <span className="text-foreground/40">investing consistently shouldn’t be.</span>
        </h2>

        <div className="grid sm:grid-cols-2 gap-6 mb-16">
          {problems.map((p) => (
            <div key={p.text} data-reveal className="glass-card group p-8 text-left flex items-start gap-5 transition-all duration-300 hover:border-primary/30">
              <div className={`p-3 rounded-xl bg-muted/50 ${p.color} transition-colors duration-300 group-hover:bg-primary/10`}>
                <p.icon size={28} />
              </div>
              <div>
                <p className="text-lg font-semibold mb-1">{p.text}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Properra uses UPI round-ups to turn everyday payments into small, intentional investing contributions.
                </p>
              </div>
            </div>
          ))}
        </div>

        <div data-reveal className="relative inline-block">
          <p className="text-xl sm:text-2xl font-display font-bold gradient-text tracking-tight mb-2">
            Properra removes the friction.
          </p>
          <div className="text-sm sm:text-base font-medium text-muted-foreground/80 lowercase italic flex items-center justify-center gap-2">
            <span>&mdash;</span>
            <TypingEffect
              phrases={[
                "No expertise needed.",
                "No large capital required.",
                "Just your everyday UPI payments.",
                "Properra does the rest."
              ]}
              className="text-primary/90"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
