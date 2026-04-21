import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useCountUp } from "@/hooks/useCountUp";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const FinalCTASection = () => {
  const navigate = useNavigate();
  const ref = useScrollReveal<HTMLDivElement>();
  const waitlist = useCountUp(12400);
  const tracked = useCountUp(38);

  const startingPoint = useCountUp(7, 100, 1500);

  return (
    <section id="cta" className="section-padding mesh-gradient relative overflow-hidden">
      <div ref={ref} className="mx-auto max-w-3xl text-center relative z-10">
        <h2 data-reveal className="font-display text-4xl sm:text-5xl lg:text-7xl font-bold mb-8 leading-tight">
          Your wealth-building journey starts with{" "}
          <span ref={startingPoint.ref as React.RefObject<HTMLSpanElement>} className="gradient-text">
            ₹{startingPoint.value}.
          </span>
        </h2>
        <p data-reveal className="text-muted-foreground text-base sm:text-lg mb-10 max-w-lg mx-auto">
          No expertise needed. No large capital. Just everyday UPI round-ups — and Properra does the rest.
        </p>

        <div data-reveal className="flex flex-wrap justify-center gap-4 mb-12">
          <button
            type="button"
            className="btn-primary text-base"
            onClick={() => navigate("/signup")}
          >
            Request demo access <ArrowRight className="ml-2 h-4 w-4" />
          </button>
          <button className="btn-ghost opacity-60 cursor-not-allowed">
            Download App — Coming Soon
          </button>
        </div>

        <div data-reveal className="flex flex-wrap justify-center gap-8 sm:gap-12">
          <div className="text-center">
            <p ref={waitlist.ref as React.RefObject<HTMLParagraphElement>} className="mono text-2xl sm:text-3xl font-bold">{waitlist.value.toLocaleString()}+</p>
            <p className="text-xs text-muted-foreground mt-1">Waitlist Users</p>
          </div>
          <div className="text-center">
            <p ref={tracked.ref as React.RefObject<HTMLParagraphElement>} className="mono text-2xl sm:text-3xl font-bold">₹{tracked.value}L+</p>
            <p className="text-xs text-muted-foreground mt-1">Spare Change Tracked</p>
          </div>
          <div className="text-center">
            <p className="mono text-2xl sm:text-3xl font-bold">3</p>
            <p className="text-xs text-muted-foreground mt-1">Asset Classes</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
