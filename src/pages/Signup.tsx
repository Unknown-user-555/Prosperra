import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, User, Mail, Phone, Lock, ArrowRight, Loader2, Check, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { signupUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import BrandLogo from "@/components/kuverra/BrandLogo";

const PASSWORD_CRITERIA = [
  { key: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { key: "uppercase", label: "Uppercase letter (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { key: "lowercase", label: "Lowercase letter (a-z)", test: (p: string) => /[a-z]/.test(p) },
  { key: "number", label: "Number (0-9)", test: (p: string) => /[0-9]/.test(p) },
  { key: "symbol", label: "Special symbol (!@#$%...)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

const getStrengthInfo = (passed: number) => {
  if (passed <= 1) return { label: "Weak", color: "bg-destructive" };
  if (passed <= 2) return { label: "Fair", color: "bg-yellow-500" };
  if (passed <= 3) return { label: "Good", color: "bg-blue-500" };
  if (passed === 4) return { label: "Strong", color: "bg-emerald-500" };
  return { label: "Excellent", color: "bg-primary" };
};

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[\d\s-]{7,15}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else {
      const failedCriteria = PASSWORD_CRITERIA.filter(c => !c.test(formData.password));
      if (failedCriteria.length > 0) {
        newErrors.password = "Password does not meet all strength requirements";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await signupUser(formData);
      if (result.data) login(result.data);
      toast({
        title: "Welcome to Properra!",
        description: result.message,
      });
      navigate("/onboarding");
    } catch (error: any) {
      toast({
        title: "Signup failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background mesh gradient */}
      <div className="absolute inset-0 mesh-gradient pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <BrandLogo className="h-8 w-8 transition-transform duration-300 group-hover:scale-110" />
            <span className="font-display text-3xl font-bold tracking-tighter gradient-text">
              Properra
            </span>
          </Link>
          <p className="text-muted-foreground mt-3 text-sm">
            Create your account to start investing smarter
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5" id="signup-form">
            {/* Name Field */}
            <div className="space-y-2">
              <label htmlFor="signup-name" className="text-sm font-medium text-foreground flex items-center gap-2">
                <User size={14} className="text-muted-foreground" />
                Full Name
              </label>
              <div className="relative">
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`w-full h-11 rounded-xl bg-input border ${
                    errors.name ? "border-destructive" : "border-border"
                  } px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-transparent transition-all duration-200`}
                />
              </div>
              {errors.name && (
                <p className="text-xs text-destructive mt-1">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="signup-email" className="text-sm font-medium text-foreground flex items-center gap-2">
                <Mail size={14} className="text-muted-foreground" />
                Email Address
              </label>
              <div className="relative">
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={`w-full h-11 rounded-xl bg-input border ${
                    errors.email ? "border-destructive" : "border-border"
                  } px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-transparent transition-all duration-200`}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive mt-1">{errors.email}</p>
              )}
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
              <label htmlFor="signup-phone" className="text-sm font-medium text-foreground flex items-center gap-2">
                <Phone size={14} className="text-muted-foreground" />
                Phone Number
              </label>
              <div className="relative">
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className={`w-full h-11 rounded-xl bg-input border ${
                    errors.phone ? "border-destructive" : "border-border"
                  } px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-transparent transition-all duration-200`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-destructive mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label htmlFor="signup-password" className="text-sm font-medium text-foreground flex items-center gap-2">
                <Lock size={14} className="text-muted-foreground" />
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Strong password required"
                  className={`w-full h-11 rounded-xl bg-input border ${
                    errors.password ? "border-destructive" : "border-border"
                  } px-4 pr-12 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-transparent transition-all duration-200`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive mt-1">{errors.password}</p>
              )}
            </div>

            {/* Password strength indicator */}
            {formData.password && (
              <PasswordStrengthIndicator password={formData.password} />
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              id="signup-submit"
              className="btn-primary w-full !py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Create Account
                  <ArrowRight size={16} />
                </span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted-foreground">
                Already have an account?
              </span>
            </div>
          </div>

          {/* Login Link */}
          <Link
            to="/login"
            id="goto-login"
            className="btn-ghost w-full !py-3 text-sm block text-center"
          >
            Sign in instead
          </Link>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          By creating an account, you agree to our{" "}
            <a href="#" className="text-primary hover:underline">Terms of Service</a>{" "}
          and{" "}
          <a href="#" className="text-primary hover:underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
};

/** Live password strength checklist + progress bar */
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const results = useMemo(
    () => PASSWORD_CRITERIA.map((c) => ({ ...c, passed: c.test(password) })),
    [password]
  );
  const passed = results.filter((r) => r.passed).length;
  const { label, color } = getStrengthInfo(passed);

  return (
    <div className="space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-200">
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="flex gap-1">
          {PASSWORD_CRITERIA.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i < passed ? color : "bg-muted"
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between items-center">
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{passed}/{PASSWORD_CRITERIA.length}</p>
        </div>
      </div>

      {/* Criteria checklist */}
      <ul className="grid grid-cols-1 gap-1">
        {results.map((r) => (
          <li
            key={r.key}
            className={`flex items-center gap-2 text-xs transition-colors duration-200 ${
              r.passed ? "text-emerald-400" : "text-muted-foreground"
            }`}
          >
            {r.passed ? (
              <Check size={12} className="shrink-0" />
            ) : (
              <X size={12} className="shrink-0 opacity-40" />
            )}
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Signup;
