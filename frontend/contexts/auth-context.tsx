"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/auth-storage";
import {
  getMe,
  logoutRequest,
  patchMe,
  tryRefreshSession,
  type PatchUsersMeBody,
  type User,
} from "@/lib/api";
import { getApiBaseUrl } from "@/lib/config";

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  login: (email: string, password: string, redirectTo?: string) => Promise<void>;
  register: (email: string, password: string, name?: string, redirectTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: PatchUsersMeBody) => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

async function postAuth(
  path: "/auth/login" | "/auth/register",
  body: Record<string, unknown>
): Promise<{ accessToken: string; user: User }> {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as {
    accessToken?: string;
    user?: User;
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new Error(data.error?.message ?? "Request failed");
  }
  if (!data.accessToken || !data.user) {
    throw new Error("Invalid response");
  }
  return { accessToken: data.accessToken, user: data.user };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const token = getAccessToken();
      if (!token) {
        setIsReady(true);
        return;
      }
      try {
        const u = await getMe();
        if (!cancelled) setUser(u);
      } catch {
        const ok = await tryRefreshSession();
        if (cancelled) return;
        if (!ok) {
          setIsReady(true);
          return;
        }
        try {
          const u = await getMe();
          if (!cancelled) setUser(u);
        } catch {
          clearAccessToken();
        }
      } finally {
        if (!cancelled) setIsReady(true);
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = React.useCallback(
    async (email: string, password: string, redirectTo = "/dashboard") => {
      const { accessToken, user: u } = await postAuth("/auth/login", {
        email,
        password,
      });
      setAccessToken(accessToken);
      setUser(u);
      router.push(redirectTo);
    },
    [router]
  );

  const register = React.useCallback(
    async (email: string, password: string, name?: string, redirectTo = "/dashboard") => {
      const { accessToken, user: u } = await postAuth("/auth/register", {
        email,
        password,
        ...(name ? { name } : {}),
      });
      setAccessToken(accessToken);
      setUser(u);
      router.push(redirectTo);
    },
    [router]
  );

  const logout = React.useCallback(async () => {
    await logoutRequest();
    setUser(null);
    router.push("/login");
  }, [router]);

  const updateProfile = React.useCallback(async (patch: PatchUsersMeBody) => {
    const u = await patchMe(patch);
    setUser(u);
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      isReady,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, isReady, login, register, logout, updateProfile]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
