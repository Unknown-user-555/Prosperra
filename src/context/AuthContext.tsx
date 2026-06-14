import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { AuthData, logoutUser, getStoredUser } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthContextValue {
  user: AuthData["user"] | null;
  isLoggedIn: boolean;
  login: (data: AuthData) => void;
  logout: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  // Initialise from localStorage so state survives page refresh
  const [user, setUser] = useState<AuthData["user"] | null>(() =>
    getStoredUser()
  );

  const login = useCallback((data: AuthData) => {
    // api.ts already persists the token + user to localStorage;
    // here we just sync React state.
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    logoutUser(); // clears localStorage
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  // Listen for the global "auth:logout" event fired by the api.ts 401 interceptor
  useEffect(() => {
    const handle = () => logout();
    window.addEventListener("auth:logout", handle);
    return () => window.removeEventListener("auth:logout", handle);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn: !!user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
};
