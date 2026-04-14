import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
  _isRefreshing?: boolean;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (err: unknown) => void }[] = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((promise) => {
    if (token) {
      promise.resolve(token);
    } else {
      promise.reject(error);
    }
  });
  failedQueue = [];
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("bo-auth-storage");
    if (!stored) return null;
    return JSON.parse(stored)?.state?.token ?? null;
  } catch {
    return null;
  }
}

function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("bo-auth-storage");
    if (!stored) return null;
    return JSON.parse(stored)?.state?.refreshToken ?? null;
  } catch {
    return null;
  }
}

function updateStoredTokens(token: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem("bo-auth-storage");
    if (!stored) return;
    const parsed = JSON.parse(stored);
    parsed.state.token = token;
    parsed.state.refreshToken = refreshToken;
    localStorage.setItem("bo-auth-storage", JSON.stringify(parsed));
  } catch { /* ignore */ }
}

function clearStorageAndRedirect() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bo-auth-storage");
  window.location.href = "/login";
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    if (!config) return Promise.reject(error);

    if (error.response?.status === 401 && !config._isRefreshing) {
      const refreshToken = getStoredRefreshToken();

      if (!refreshToken) {
        clearStorageAndRedirect();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          config.headers.Authorization = `Bearer ${token}`;
          return api(config);
        });
      }

      isRefreshing = true;
      config._isRefreshing = true;

      try {
        const res = await axios.post(
          `${config.baseURL ?? api.defaults.baseURL}/auth/refresh`,
          { refresh_token: refreshToken }
        );
        const newToken = res.data.access_token;
        const newRefreshToken = res.data.refresh_token;
        updateStoredTokens(newToken, newRefreshToken);
        processQueue(null, newToken);
        config.headers.Authorization = `Bearer ${newToken}`;
        return api(config);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearStorageAndRedirect();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const isRetryable = !error.response || error.response.status >= 500;
    if (isRetryable) {
      config._retryCount = (config._retryCount ?? 0) + 1;
      if (config._retryCount <= 3) {
        await new Promise((r) => setTimeout(r, 1000 * config._retryCount!));
        return api(config);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
