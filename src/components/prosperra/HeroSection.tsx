import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, Lock, Building2, Smartphone, Wifi, Battery, Signal } from "lucide-react";
import BrandLogo from "./BrandLogo";

const notifications = [
  { id: 1, icon: "🍕", name: "Swiggy", flow: "₹93 → ₹100", amount: "+₹7", time: "just now", delta: 7 },
  { id: 2, icon: "🛺", name: "Ola Auto", flow: "₹47 → ₹50", amount: "+₹3", time: "2m ago", delta: 3 },
  { id: 3, icon: "☕", name: "Starbucks", flow: "₹385 → ₹390", amount: "+₹5", time: "5m ago", delta: 5 },
  { id: 4, icon: "🛒", name: "BigBasket", flow: "₹762 → ₹770", amount: "+₹8", time: "12m ago", delta: 8 },
  { id: 5, icon: "🎬", name: "Netflix", flow: "₹199 → ₹200", amount: "+₹1", time: "1h ago", delta: 1 },
];

const HeroSection = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalInvested, setTotalInvested] = useState(4280);
  const [feed, setFeed] = useState([notifications[0]]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const nextIndex = (prev + 1) % notifications.length;
        const nextNotif = notifications[nextIndex];

        setFeed((prevFeed) => {
          const newFeed = [nextNotif, ...prevFeed.slice(0, 4)];
          return newFeed;
        });

        setTotalInvested((prevTotal) => prevTotal + nextNotif.delta);
        return nextIndex;
      });
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center pt-24 pb-12 overflow-hidden mesh-gradient">
      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          {/* Left - Hero Content */}
          <div className="flex flex-col">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-muted-foreground mb-8 w-fit"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-green animate-glow-pulse" />
              Micro-investing with UPI round-ups · Early Access
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.05] tracking-tight mb-8"
            >
              Invest your spare change{" "}
              <span className="gradient-text">automatically</span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-foreground/80 max-w-xl mb-10 leading-relaxed"
            >
              Pay normally. Properra rounds up each transaction and invests the difference across your chosen assets — with clean, transparent rules.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-12"
            >
              <button
                type="button"
                className="btn-primary group"
                onClick={() => navigate("/signup")}
              >
                Get Early Access <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                See How It Works <ChevronDown className="ml-2 h-4 w-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.06em] font-medium"
              style={{ color: 'rgba(255,255,255,0.28)' }}
            >
              <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Secure sign-in</span>
              <span className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> Encrypted data handling</span>
              <span className="flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" /> Mobile experience — coming soon</span>
            </motion.div>
          </div>

          {/* Right - iPhone Mockup */}
          <div className="relative flex justify-center lg:justify-end">

            {/* Emerald/Purple glow behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[480px] pointer-events-none z-0"
              style={{
                background: "radial-gradient(ellipse, rgba(0,255,163,0.1) 0%, rgba(124,58,237,0.06) 50%, transparent 70%)",
                filter: "blur(50px)"
              }}
            />

            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative z-10"
            >
              {/* iPhone 15 Pro Frame */}
              <div
                className="relative w-[270px] h-[580px] bg-[#0C0F1A] rounded-[48px] border border-white/12 overflow-hidden"
                style={{
                  boxShadow: `
                    0 0 0 1px rgba(255,255,255,0.05),
                    0 50px 100px rgba(0,0,0,0.7),
                    0 0 80px rgba(0,255,163,0.06),
                    inset 0 1px 0 rgba(255,255,255,0.1)
                  `
                }}
              >
                {/* Dynamic Island */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[110px] h-[32px] bg-black rounded-[20px] z-50 flex items-center justify-center gap-1.5">
                  <div className="w-[45px] h-[4px] bg-white/10 rounded-full" /> {/* Mic pill */}
                  <div className="w-[5px] h-[5px] rounded-full bg-[#00FF00]/30 shadow-[0_0_5px_#00FF0033]" /> {/* Camera dot */}
                </div>

                {/* Side Buttons */}
                <div className="absolute -right-[1px] top-[120px] w-[3.5px] h-[60px] bg-white/10 rounded-l-[2px]" /> {/* Power */}
                <div className="absolute -left-[1px] top-[80px] w-[3.5px] h-[28px] bg-white/10 rounded-r-[2px]" />  {/* Silent */}
                <div className="absolute -left-[1px] top-[120px] w-[3.5px] h-[52px] bg-white/10 rounded-r-[2px]" /> {/* Vol Up */}
                <div className="absolute -left-[1px] top-[182px] w-[3.5px] h-[52px] bg-white/10 rounded-r-[2px]" /> {/* Vol Down */}

                {/* Status Bar */}
                <div className="flex justify-between items-center px-6 pt-10 pb-2 text-white/50 font-mono text-[10px]">
                  <span>9:41</span>
                  <div className="flex items-center gap-1.5">
                    <Signal size={10} />
                    <Wifi size={10} />
                    <Battery size={10} />
                  </div>
                </div>

                {/* App Header */}
                <div className="px-5 py-2 border-b border-white/[0.04] mb-4 flex items-center gap-2">
                  <BrandLogo className="h-5 w-5" />
                  <div>
                    <h2 className="font-display font-bold text-white text-[14px] leading-tight tracking-tight">Properra</h2>
                    <p className="font-mono text-[8px] text-[#00FFA3] uppercase tracking-widest opacity-80">Live Engine</p>
                  </div>
                </div>

                {/* Portfolio Card */}
                <div
                  className="mx-4 mb-6 rounded-2xl p-4 border border-[#00FFA3]/10 flex justify-between items-end relative overflow-hidden"
                  style={{ background: "linear-gradient(135deg, rgba(0,255,163,0.08), rgba(124,58,237,0.06))" }}
                >
                  <div>
                    <p className="font-mono text-[9px] text-white/40 mb-1 uppercase tracking-tight">TOTAL INVESTED</p>
                    <motion.h3
                      key={totalInvested}
                      initial={{ opacity: 0.5, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-mono text-[20px] font-bold text-white mb-1"
                    >
                      ₹{totalInvested.toLocaleString()}
                    </motion.h3>
                    <p className="text-[10px] text-[#00FFA3] font-medium">+14.2% all time</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[9px] text-white/40 mb-1 uppercase tracking-tight">TODAY</p>
                    <p className="text-[14px] font-bold text-[#00FFA3]">+₹29</p>
                    <p className="text-[9px] text-white/30 truncate">6 round-ups</p>
                  </div>
                </div>

                {/* Notification Feed */}
                <div className="px-4 pb-12 overflow-hidden h-[300px]">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Recent Round-Ups</span>
                    <span className="text-[9px] text-[#00FFA3] font-black tracking-widest flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" /> LIVE
                    </span>
                  </div>

                  <div className="space-y-2 relative">
                    <AnimatePresence initial={false} mode="popLayout">
                      {feed.map((notif, i) => (
                        <motion.div
                          key={notif.id + "-" + i}
                          layout
                          initial={{ opacity: 0, y: -20, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                          transition={{ type: "spring", damping: 30, stiffness: 250 }}
                          className={`flex items-center gap-3 p-3 rounded-xl border ${i === 0 ? "border-[#00FFA3]/15 bg-[#00FFA3]/04" : "border-white/5 bg-[#111520]/80"}`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-lg shrink-0">{notif.icon}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-white truncate">{notif.name}</p>
                            <p className="text-[10px] text-white/40 truncate">{notif.flow}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[12px] font-bold text-[#00FFA3]">{notif.amount}</p>
                            <p className="text-[9px] text-white/30">{notif.time}</p>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1 (Top Right) */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-[55px] top-[70px] z-20 whitespace-nowrap bg-[#0E121C]/95 border border-[#00FFA3]/25 rounded-xl px-3.5 py-2 shadow-2xl"
              >
                <p className="text-[11px] text-white font-medium">
                  +<span className="text-[#00FFA3]">₹7</span> invested now
                </p>
              </motion.div>

              {/* Floating Badge 2 (Bottom Left) */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute -left-[65px] bottom-[90px] z-20 whitespace-nowrap bg-[#0E121C]/95 border border-[#00FFA3]/25 rounded-xl px-3.5 py-2 shadow-2xl"
              >
                <motion.p
                  key={totalInvested}
                  className="text-[11px] text-white font-medium"
                >
                  Total: ₹{totalInvested.toLocaleString()}
                </motion.p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
