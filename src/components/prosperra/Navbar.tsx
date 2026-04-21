import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <Link to="/" className="flex items-center gap-2.5 group">
          <BrandLogo className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-display text-2xl font-bold tracking-tighter gradient-text">Properra</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#how" className="hover:text-foreground transition-colors">How It Works</a>
          <a href="#market" className="hover:text-foreground transition-colors">Markets</a>
          <a href="#security" className="hover:text-foreground transition-colors">Security</a>
          <a href="#calculator" className="hover:text-foreground transition-colors">Calculator</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="btn-ghost !py-2.5 !px-5 text-xs" id="nav-login">Sign In</Link>
          <Link to="/signup" className="btn-primary !py-2.5 !px-6 text-xs" id="nav-signup">Sign Up</Link>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button className="text-foreground" onClick={() => setOpen(!open)}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-4 py-6 space-y-4">
          <a href="#how" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>How It Works</a>
          <a href="#market" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Markets</a>
          <a href="#security" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Security</a>
          <a href="#calculator" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Calculator</a>
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <Link to="/login" className="btn-ghost !py-2.5 text-xs text-center" onClick={() => setOpen(false)}>Sign In</Link>
            <Link to="/signup" className="btn-primary !py-2.5 text-xs text-center" onClick={() => setOpen(false)}>Sign Up</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
