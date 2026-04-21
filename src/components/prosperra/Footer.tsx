import BrandLogo from "./BrandLogo";

const Footer = () => (
  <footer className="border-t border-border px-4 sm:px-6 lg:px-8 py-12">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
        <div className="flex items-center gap-2">
          <BrandLogo className="h-6 w-6" />
          <span className="font-display text-lg font-bold gradient-text">Properra</span>
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-muted-foreground">
          <a href="#" className="hover:text-foreground transition-colors">About</a>
          <a href="#" className="hover:text-foreground transition-colors">Security</a>
          <a href="#" className="hover:text-foreground transition-colors">Blog</a>
          <a href="#" className="hover:text-foreground transition-colors">Careers</a>
          <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-foreground transition-colors">Terms</a>
          <a href="#" className="hover:text-foreground transition-colors">Contact</a>
        </div>
      </div>
      <div className="border-t border-border pt-6 space-y-2">
        <p className="text-[10px] text-muted-foreground">© {new Date().getFullYear()} Properra Technologies Pvt. Ltd.</p>
        <p className="text-[10px] text-muted-foreground">
          Returns shown in this prototype are illustrative. Investing involves risk.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
