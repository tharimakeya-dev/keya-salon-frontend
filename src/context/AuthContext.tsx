"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authClient } from "@/lib/auth-client";
import { clearCachedToken } from "@/lib/api";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isBlocked: boolean;
  refreshUser: () => Promise<UserProfile | null>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const res = await fetch("/api/token", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.user) {
        setUser(data.user);
        setIsBlocked(Boolean(data.user.isBlocked));
        return data.user as UserProfile;
      }

      if (res.status === 403 && data?.code === "USER_BLOCKED" && data?.user) {
        setUser(data.user);
        setIsBlocked(true);
        clearCachedToken();
        return data.user as UserProfile;
      }

      setUser(null);
      setIsBlocked(false);
      clearCachedToken();
      return null;
    } catch {
      setUser(null);
      setIsBlocked(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signOutUser = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearCachedToken();
      setUser(null);
      setIsBlocked(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isBlocked,
        refreshUser,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
