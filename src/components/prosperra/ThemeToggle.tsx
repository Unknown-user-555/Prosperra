import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <button
      id="theme-toggle"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background/60 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-primary/40 hover:shadow-[0_0_20px_rgba(0,255,163,0.15)] group"
    >
      {/* Sun icon */}
      <Sun
        size={18}
        className={`absolute transition-all duration-500 ${
          isDark
            ? "opacity-0 rotate-90 scale-0"
            : "opacity-100 rotate-0 scale-100 text-amber-500"
        }`}
      />
      {/* Moon icon */}
      <Moon
        size={18}
        className={`absolute transition-all duration-500 ${
          isDark
            ? "opacity-100 rotate-0 scale-100 text-primary"
            : "opacity-0 -rotate-90 scale-0"
        }`}
      />
    </button>
  );
};

export default ThemeToggle;
