import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Lock, Files, Fingerprint, ShieldCheck, Building2, Eye, LucideIcon } from "lucide-react";

interface Badge {
  icon: LucideIcon;
  title: string;
  desc?: string;
  color: string;
}

const badges: Badge[] = [
  { icon: Lock, title: "Passwords are hashed (bcrypt)", color: "text-blue-400" },
  { icon: ShieldCheck, title: "JWT token authentication", color: "text-accent-green" },
  { icon: Building2, title: "Protected routes (auth middleware)", color: "text-emerald-400" },
  { icon: Eye, title: "Full transparency", desc: "See exactly where every rupee is invested — stocks, gold, or crypto. Pick and choose your own split anytime.", color: "text-cyan-400" },
  { icon: Files, title: "Only safe profile fields returned", color: "text-accent-purple" },
  { icon: Fingerprint, title: "No plain-text credentials stored", color: "text-amber-400" },
];

const SecuritySection = () => {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.08 });

  return (
    <section id="security" className="section-padding">
      <div ref={ref} className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <h2 data-reveal className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Security you can trust <span className="gradient-text">by design.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {badges.map((b) => (
            <div key={b.title} data-reveal className="glass-card p-6 flex flex-col items-center text-center group hover:border-primary/30 transition-colors">
              <div className={`p-3 rounded-xl bg-muted/50 ${b.color} mb-4 transition-colors duration-300 group-hover:bg-primary/10`}>
                <b.icon size={24} />
              </div>
              <p className="font-semibold text-sm tracking-tight">{b.title}</p>
              {b.desc && (
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{b.desc}</p>
              )}
            </div>
          ))}
        </div>

        <div data-reveal className="mt-6 text-center max-w-2xl mx-auto text-sm text-muted-foreground leading-relaxed px-4">
          In this prototype, sign-in uses hashed passwords and token-based API access. No generic compliance badges here—just practical security patterns.
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;
