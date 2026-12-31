import { safeReadJSON, safeWriteJSON, safeRemoveKey } from "./storage";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const TOKEN_KEY = "resin-auth-token";
export const USER_KEY = "resin-current-user";
export const ADMIN_TOKEN_KEY = "resin-admin-token";
export const ADMIN_USER_KEY = "resin-admin-user";

export function getAuthToken(scope = "customer") {
  try {
    const key = scope === "admin" ? ADMIN_TOKEN_KEY : TOKEN_KEY;
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

export function getStoredUser(scope = "customer") {
  const key = scope === "admin" ? ADMIN_USER_KEY : USER_KEY;
  return safeReadJSON(key, null);
}

export function setAuthSession(user, token, scope = "customer") {
  const userKey = scope === "admin" ? ADMIN_USER_KEY : USER_KEY;
  const tokenKey = scope === "admin" ? ADMIN_TOKEN_KEY : TOKEN_KEY;

  if (user) {
    safeWriteJSON(userKey, user);
  }
  if (token) {
    try {
      localStorage.setItem(tokenKey, token);
    } catch {
      // Ignore storage errors
    }
  }
}

export function clearAuthSession(scope = "customer") {
  if (scope === "admin") {
    safeRemoveKey(ADMIN_USER_KEY);
    safeRemoveKey(ADMIN_TOKEN_KEY);
    safeRemoveKey("resin-admin-logged-in");
  } else {
    safeRemoveKey(USER_KEY);
    safeRemoveKey(TOKEN_KEY);
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, auth = true, scope = "customer" } = {}
) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getAuthToken(scope);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fallbackMessage =
      response.status === 502 || response.status === 503 || response.status === 504
        ? "Backend server is offline (port 8000). Please start MongoDB and run 'npm start' in the backend folder."
        : `Request failed (${response.status})`;
    const error = new Error(data.error || fallbackMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function fetchProductsCached(queryString = "") {
  try {
    const url = queryString ? `/api/products?${queryString}` : "/api/products";
    const data = await apiRequest(url, { auth: false });
    const products = Array.isArray(data.products) ? data.products : [];
    if (!queryString) {
      safeWriteJSON("resin-products", products);
    }
    return products;
  } catch {
    return safeReadJSON("resin-products", []);
  }
}
