import { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./contexts";
import {
  apiRequest,
  clearAuthSession,
  getAuthToken,
  getStoredUser,
  setAuthSession,
} from "../utils/api";

export function AuthProvider({ children }) {
  // Separate Customer session
  const [user, setUser] = useState(() => {
    const stored = getStoredUser("customer");
    return stored?.role === "admin" ? null : stored;
  });
  const [token, setToken] = useState(() => {
    const stored = getStoredUser("customer");
    return stored?.role === "admin" ? "" : getAuthToken("customer");
  });

  // Separate Admin session
  const [adminUser, setAdminUser] = useState(() => {
    const stored = getStoredUser("admin");
    return stored?.role === "admin" ? stored : null;
  });
  const [adminToken, setAdminToken] = useState(() => getAuthToken("admin"));

  // Clean up any legacy mixed admin session saved inside customer keys
  useEffect(() => {
    const legacyCustomer = getStoredUser("customer");
    if (legacyCustomer?.role === "admin") {
      clearAuthSession("customer");
    }
  }, []);

  // Verify customer session on load
  useEffect(() => {
    const activeToken = getAuthToken("customer");
    const activeUser = getStoredUser("customer");
    if (!activeToken || activeUser?.role === "admin") return;

    let cancelled = false;
    apiRequest("/api/auth/me", { scope: "customer" })
      .then((data) => {
        if (!cancelled && data?.user) {
          setUser(data.user);
          setAuthSession(data.user, activeToken, "customer");
        }
      })
      .catch((err) => {
        if (!cancelled && (err.status === 401 || err.status === 403)) {
          clearAuthSession("customer");
          setUser(null);
          setToken("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Verify admin session on load
  useEffect(() => {
    const activeToken = getAuthToken("admin");
    if (!activeToken) return;

    let cancelled = false;
    apiRequest("/api/auth/me", { scope: "admin" })
      .then((data) => {
        if (!cancelled && data?.user?.role === "admin") {
          setAdminUser(data.user);
          setAuthSession(data.user, activeToken, "admin");
        } else if (!cancelled) {
          clearAuthSession("admin");
          setAdminUser(null);
          setAdminToken("");
        }
      })
      .catch((err) => {
        if (!cancelled && (err.status === 401 || err.status === 403)) {
          clearAuthSession("admin");
          setAdminUser(null);
          setAdminToken("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((nextUser, nextToken) => {
    setAuthSession(nextUser, nextToken, "customer");
    setUser(nextUser);
    setToken(nextToken || "");
  }, []);

  const logout = useCallback(() => {
    clearAuthSession("customer");
    setUser(null);
    setToken("");
  }, []);

  const updateUser = useCallback((nextUser, nextToken) => {
    const finalToken = nextToken || getAuthToken("customer");
    setAuthSession(nextUser, finalToken, "customer");
    setUser(nextUser);
    if (nextToken) setToken(nextToken);
  }, []);

  const loginAdmin = useCallback((nextAdmin, nextToken) => {
    setAuthSession(nextAdmin, nextToken, "admin");
    setAdminUser(nextAdmin);
    setAdminToken(nextToken || "");
  }, []);

  const logoutAdmin = useCallback(() => {
    clearAuthSession("admin");
    setAdminUser(null);
    setAdminToken("");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
        updateUser,
        adminUser,
        adminToken,
        isAdmin: Boolean(adminUser?.role === "admin" && adminToken),
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
