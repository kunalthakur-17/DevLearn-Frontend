"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  authService,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/services/api";
import type { AdminUser } from "@/types";

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Provides admin authentication state across /admin pages.
 * Public visitors never need to sign in to browse, comment, like, or download.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const me = await authService.me();
      setAdmin(me);
    } catch {
      // Clear expired or invalid tokens so the admin login gate renders cleanly
      clearStoredToken();
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email: string, password: string) => {
    const res = await authService.login(email, password);
    setStoredToken(res.access_token);
    setAdmin(res.user);
    return res.user;
  };

  const logout = () => {
    clearStoredToken();
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
