import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface AuthContextValue {
  isOwner: boolean;
  isChecking: boolean;
  ownerLogin: string | null;
  expiresAt: number | null;
  refreshSession: () => Promise<boolean>;
  startLogin: () => void;
  logout: () => Promise<void>;
  /** Redirects to Owner Login if the current session is missing/expired/invalid. */
  requireOwnerAuth: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isOwner, setIsOwner] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [ownerLogin, setOwnerLogin] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        setIsOwner(false);
        setOwnerLogin(null);
        setExpiresAt(null);
        return false;
      }
      const data = (await res.json()) as {
        isOwner?: boolean;
        login?: string;
        expiresAt?: number;
      };
      const valid = data?.isOwner === true;
      setIsOwner(valid);
      setOwnerLogin(valid ? data.login || null : null);
      setExpiresAt(valid && typeof data.expiresAt === 'number' ? data.expiresAt : null);
      return valid;
    } catch {
      setIsOwner(false);
      setOwnerLogin(null);
      setExpiresAt(null);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const startLogin = useCallback(() => {
    // Full-page navigation so GitHub OAuth runs cleanly and sets the persistent HttpOnly cookie
    window.location.assign('/api/auth/login');
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
      });
    } finally {
      setIsOwner(false);
      setOwnerLogin(null);
      setExpiresAt(null);
    }
  }, []);

  const requireOwnerAuth = useCallback(() => {
    if (isOwner) return true;
    startLogin();
    return false;
  }, [isOwner, startLogin]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isOwner,
      isChecking,
      ownerLogin,
      expiresAt,
      refreshSession,
      startLogin,
      logout,
      requireOwnerAuth,
    }),
    [isOwner, isChecking, ownerLogin, expiresAt, refreshSession, startLogin, logout, requireOwnerAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
