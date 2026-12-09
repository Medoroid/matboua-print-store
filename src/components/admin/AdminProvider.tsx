"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiError, errorMessage, type Brand } from "@/lib/api";
import {
  adminLogin,
  adminMe,
  adminToken,
  clearAdminToken,
  saveAdminToken,
  type AdminUser,
} from "@/lib/admin";

type AdminStatus = "checking" | "anon" | "ready";

type AdminContextValue = {
  status: AdminStatus;
  token: string | null;
  user: AdminUser | null;
  brandName?: string;
  brandLogo?: string | null;
  brand?: Brand | null;
  loggingIn: boolean;
  loginError: string | null;
  sessionExpired: boolean;
  /** Bumped by "تحديث" so every panel reloads its own data. */
  revision: number;
  refresh: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

function friendlyLoginError(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.status === 401 || cause.status === 403) return "البريد أو كلمة المرور غير صحيحة.";
    if (cause.status >= 500) return "خدمة الدخول مش متاحة دلوقتي — جرّب تاني بعد شوية.";
  }
  return errorMessage(cause);
}

export function AdminProvider({
  brandName,
  brandLogo,
  brand,
  children,
}: {
  brandName?: string;
  brandLogo?: string | null;
  brand?: Brand | null;
  children: ReactNode;
}) {
  const [status, setStatus] = useState<AdminStatus>("checking");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const saved = adminToken();
      if (!saved) {
        if (!cancelled) setStatus("anon");
        return;
      }
      try {
        const me = await adminMe(saved);
        if (me.role !== "admin") throw new ApiError("الحساب ده مش حساب إدارة.", 403, "ROLE");
        if (cancelled) return;
        setToken(saved);
        setUser(me);
        setStatus("ready");
      } catch (cause) {
        clearAdminToken();
        if (cancelled) return;
        if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
          setLoginError("انتهت الجلسة — سجّل الدخول تاني.");
        }
        setStatus("anon");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoggingIn(true);
    setLoginError(null);
    try {
      const result = await adminLogin(email.trim(), password);
      if (result.user.role !== "admin") {
        setLoginError("الحساب ده مش حساب إدارة.");
        return;
      }
      saveAdminToken(result.token);
      setToken(result.token);
      setUser(result.user);
      setSessionExpired(false);
      setStatus("ready");
      setRevision((value) => value + 1);
    } catch (cause) {
      setLoginError(friendlyLoginError(cause));
    } finally {
      setLoggingIn(false);
    }
  }, []);

  const signOut = useCallback(() => {
    clearAdminToken();
    setToken(null);
    setUser(null);
    setStatus("anon");
    setLoginError(null);
    setSessionExpired(false);
  }, []);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  /**
   * A panel that gets a 401 must end the session for good. Panels call this so
   * every route returns to the login screen instead of showing stale data.
   */
  const expire = useCallback(() => {
    clearAdminToken();
    setToken(null);
    setUser(null);
    setStatus("anon");
    setSessionExpired(true);
    setLoginError("انتهت الجلسة — سجّل الدخول تاني.");
  }, []);

  const value = useMemo<AdminContextValue & { expire: () => void }>(
    () => ({
      status,
      token,
      user,
      brandName,
      brandLogo,
      brand,
      loggingIn,
      loginError,
      sessionExpired,
      revision,
      refresh,
      signIn,
      signOut,
      expire,
    }),
    [status, token, user, brandName, brandLogo, brand, loggingIn, loginError, sessionExpired, revision, refresh, signIn, signOut, expire],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin لازم يكون جوه AdminProvider");
  return context as AdminContextValue & { expire: () => void };
}
