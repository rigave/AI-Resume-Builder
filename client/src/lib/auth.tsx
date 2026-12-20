import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Navigate } from "react-router-dom";
import {
  apiForgotPassword,
  apiGoogleLogin,
  apiLogin,
  apiMe,
  apiResendVerification,
  apiResetPassword,
  apiSignup,
  apiVerifyEmail,
  getToken,
  setToken,
  type SignupResponse,
} from "./api";
import type { SessionUser } from "./resumeStore";

type AuthContextValue = {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<SessionUser>;
  loginWithGoogle: (credential: string) => Promise<SessionUser>;
  signup: (
    name: string,
    email: string,
    password: string,
  ) => Promise<SignupResponse>;
  verifyEmail: (email: string, code: string) => Promise<SessionUser>;
  resendVerification: (email: string) => Promise<{ message: string; devCode?: string }>;
  forgotPassword: (email: string) => Promise<{ message: string }>;
  resetPassword: (token: string, password: string) => Promise<SessionUser>;
  logout: () => void;
  refreshUser: () => Promise<SessionUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }

    let active = true;
    apiMe()
      .then((next) => {
        if (active) setUser(next);
      })
      .catch(() => {
        setToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const next = await apiLogin(email, password);
    setUser(next);
    return next;
  }, []);

  const loginWithGoogle = useCallback(async (credential: string) => {
    const next = await apiGoogleLogin(credential);
    setUser(next);
    return next;
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string) =>
      apiSignup(name, email, password),
    [],
  );

  const verifyEmail = useCallback(async (email: string, code: string) => {
    const next = await apiVerifyEmail(email, code);
    setUser(next);
    return next;
  }, []);

  const resendVerification = useCallback(
    (email: string) => apiResendVerification(email),
    [],
  );

  const forgotPassword = useCallback(
    (email: string) => apiForgotPassword(email),
    [],
  );

  const resetPassword = useCallback(async (token: string, password: string) => {
    const next = await apiResetPassword(token, password);
    setUser(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getToken()) return null;
    try {
      const next = await apiMe();
      setUser(next);
      return next;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      loginWithGoogle,
      signup,
      verifyEmail,
      resendVerification,
      forgotPassword,
      resetPassword,
      logout,
      refreshUser,
    }),
    [
      user,
      loading,
      login,
      loginWithGoogle,
      signup,
      verifyEmail,
      resendVerification,
      forgotPassword,
      resetPassword,
      logout,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The provider, hook, and route guard share one module on purpose.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#d4d4d8] border-t-[#7209b7]" />
          <p className="text-[12.5px] text-[#71717a]">Loading your account…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}
