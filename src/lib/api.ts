// Default to same-origin `/api` (useful when backend is co-hosted).
// For deployments where the backend is hosted separately, set `VITE_API_BASE_URL`.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

/**
 * API client for the Kuverra backend.
 * Handles JSON requests, automatic token attachment, and error parsing.
 */

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface AuthData {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
}

export interface DashboardData {
  summary: {
    totalSpent: number;
    totalRoundUps: number;
    totalInvested: number;
    pendingRoundUps: number;
    pendingCount: number;
    transactionCount: number;
  };
  spendingByCategory: { category: string; total: number; count: number }[];
  spendingByDay: { date: string; spent: number; roundUps: number; count: number }[];
  recentTransactions: TransactionItem[];
}

export interface TransactionItem {
  _id: string;
  merchant: string;
  category: string;
  amount: number;
  roundedTo: number;
  roundUp: number;
  date: string;
  source: string;
  invested: boolean;
}

export interface PaginatedTransactions {
  transactions: TransactionItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PortfolioData {
  allocation: { stocks: number; gold: number; crypto: number };
  portfolio: {
    totalInvested: number;
    stocksInvested: number;
    goldInvested: number;
    cryptoInvested: number;
  };
  history: {
    id: string;
    totalAmount: number;
    allocation: { stocks: number; gold: number; crypto: number };
    investedAt: string;
    transactionCount: number;
    status: string;
  }[];
}

/**
 * Generic fetch wrapper with JSON handling and auth token.
 */
async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem("kuverra_token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (networkError) {
    throw new Error(
      "Unable to reach the server. Please make sure the backend is running."
    );
  }

  let data: ApiResponse<T>;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Server returned an invalid response (HTTP ${response.status}). The backend may be down.`
    );
  }

  if (!response.ok) {
    // Expired / invalid token — fire a global event so AuthContext can log out
    if (response.status === 401) {
      window.dispatchEvent(new Event("auth:logout"));
    }
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// ─── Auth API ────────────────────────────────────────────────────────────────

export async function signupUser(userData: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<ApiResponse<AuthData>> {
  const result = await apiRequest<AuthData>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(userData),
  });

  // Store token on successful signup
  if (result.data?.token) {
    localStorage.setItem("kuverra_token", result.data.token);
    localStorage.setItem("kuverra_user", JSON.stringify(result.data.user));
  }

  return result;
}

export async function loginUser(credentials: {
  email: string;
  password: string;
}): Promise<ApiResponse<AuthData>> {
  const result = await apiRequest<AuthData>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  // Store token on successful login
  if (result.data?.token) {
    localStorage.setItem("kuverra_token", result.data.token);
    localStorage.setItem("kuverra_user", JSON.stringify(result.data.user));
  }

  return result;
}

export async function getCurrentUser(): Promise<
  ApiResponse<{ user: AuthData["user"] }>
> {
  return apiRequest("/auth/me");
}

export function logoutUser(): void {
  localStorage.removeItem("kuverra_token");
  localStorage.removeItem("kuverra_user");
}

export function getStoredUser(): AuthData["user"] | null {
  const stored = localStorage.getItem("kuverra_user");
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem("kuverra_token");
}

// ─── Dashboard API ───────────────────────────────────────────────────────────

export async function getDashboard(): Promise<ApiResponse<DashboardData>> {
  return apiRequest<DashboardData>("/me/dashboard");
}

// ─── Transaction API ─────────────────────────────────────────────────────────

export async function getTransactions(params?: {
  page?: number;
  limit?: number;
  category?: string;
  from?: string;
  to?: string;
}): Promise<ApiResponse<PaginatedTransactions>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.category && params.category !== "all") query.set("category", params.category);
  if (params?.from) query.set("from", params.from);
  if (params?.to) query.set("to", params.to);
  const qs = query.toString();
  return apiRequest<PaginatedTransactions>(`/transactions${qs ? `?${qs}` : ""}`);
}

export async function createTransaction(data: {
  merchant: string;
  category: string;
  amount: number;
  date?: string;
}): Promise<ApiResponse<{ transaction: TransactionItem }>> {
  return apiRequest("/transactions", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Round-Up API ────────────────────────────────────────────────────────────

export async function executeRoundUps(): Promise<ApiResponse<any>> {
  return apiRequest("/roundups/execute", {
    method: "POST",
  });
}

// ─── Portfolio API ───────────────────────────────────────────────────────────

export async function getPortfolio(): Promise<ApiResponse<PortfolioData>> {
  return apiRequest<PortfolioData>("/portfolio");
}

export async function updateAllocation(data: {
  stocks: number;
  gold: number;
  crypto: number;
}): Promise<ApiResponse<{ allocation: { stocks: number; gold: number; crypto: number } }>> {
  return apiRequest("/portfolio/allocation", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Seed API ────────────────────────────────────────────────────────────────

export async function seedData(): Promise<ApiResponse<{ count: number }>> {
  return apiRequest("/seed", {
    method: "POST",
  });
}

// ─── Market Data API ─────────────────────────────────────────────────────────
// Powered by Twelve Data (US/global) + Yahoo Finance (Indian NSE/BSE)

export interface StockQuote {
  symbol: string;
  name: string;
  close: string;
  open: string;
  high: string;
  low: string;
  previous_close: string;
  change: string;
  percent_change: string;
  volume: string;
  exchange?: string;
  currency?: string;
  market_cap?: number;
  pe?: number;
  fifty_two_week?: { high: string; low: string };
  dataSource?: string;
  delayed?: boolean;
}

export interface ScreenerFilters {
  minPE?: number;
  maxPE?: number;
  minChange?: number;
  maxPrice?: number;
  minPrice?: number;
}

export async function getMarketQuote(
  symbol: string,
  exchange?: string
): Promise<ApiResponse<StockQuote>> {
  const params = new URLSearchParams({ symbol });
  if (exchange) params.set("exchange", exchange);
  return apiRequest(`/market/quote?${params}`);
}

export async function getMarketQuotes(
  symbols: string[],
  exchange?: string
): Promise<ApiResponse<any>> {
  const params = new URLSearchParams({ symbols: symbols.join(",") });
  if (exchange) params.set("exchange", exchange);
  return apiRequest(`/market/quotes?${params}`);
}

export async function getMarketTimeSeries(
  symbol: string,
  options?: { interval?: string; outputsize?: number; exchange?: string; period?: string }
): Promise<ApiResponse<any>> {
  const params = new URLSearchParams({ symbol });
  if (options?.interval) params.set("interval", options.interval);
  if (options?.outputsize) params.set("outputsize", String(options.outputsize));
  if (options?.exchange) params.set("exchange", options.exchange);
  if (options?.period) params.set("period", options.period);
  return apiRequest(`/market/timeseries?${params}`);
}

export async function getMarketIndicator(
  name: string,
  symbol: string,
  interval: string = "1day",
  extras: Record<string, string> = {}
): Promise<ApiResponse<any>> {
  const params = new URLSearchParams({ name, symbol, interval, ...extras });
  return apiRequest(`/market/indicator?${params}`);
}

export async function searchMarket(
  query: string,
  market?: string
): Promise<ApiResponse<any>> {
  const params = new URLSearchParams({ q: query });
  if (market) params.set("market", market);
  return apiRequest(`/market/search?${params}`);
}

export async function runScreener(
  symbols: string[],
  filters: ScreenerFilters,
  exchange?: string
): Promise<ApiResponse<any>> {
  return apiRequest("/market/screener", {
    method: "POST",
    body: JSON.stringify({ symbols, filters, exchange }),
  });
}

export async function buildBasket(
  strategy: string,
  budget: number
): Promise<ApiResponse<any>> {
  return apiRequest("/market/basket", {
    method: "POST",
    body: JSON.stringify({ strategy, budget }),
  });
}

export async function getMarketStatus(): Promise<ApiResponse<any>> {
  return apiRequest("/market/status");
}
