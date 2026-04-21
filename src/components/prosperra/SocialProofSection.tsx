import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Star } from "lucide-react";

const testimonials = [
  { name: "Priya M.", city: "Mumbai", quote: "Finally something that makes investing feel like nothing. Set it and forget it.", rating: 5 },
  { name: "Rahul K.", city: "Bangalore", quote: "I invested ₹4,000 last month without even thinking about it. That's never happened before.", rating: 5 },
  { name: "Sneha T.", city: "Pune", quote: "The AI allocation feels surprisingly smart. My portfolio is up 11% in 2 months.", rating: 5 },
];

const SocialProofSection = () => {
  const ref = useScrollReveal<HTMLDivElement>({ stagger: 0.15 });

  return (
    <section className="section-padding">
      <div ref={ref} className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <h2 data-reveal className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Early users are already <span className="gradient-text">building wealth.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div key={t.name} data-reveal className="glass-card p-6 hover:border-accent-green/20 transition-all duration-300 hover:-translate-y-1">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <p className="text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.city}</p>
                </div>
                <span className="text-[9px] mono text-accent-green px-2 py-1 rounded-full border border-accent-green/20">Verified Beta User</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;
