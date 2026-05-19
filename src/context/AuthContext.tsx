import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { logout as logoutRequest, refreshTokens, signIn as signInRequest, signUp as signUpRequest } from '../api/auth';
import { configureApiAuth, setAccessToken } from '../api/http';
import { getUserFromToken, hasAnyRole, type SessionUser } from '../lib/jwt';
import type { LoginRequest, Role, SignUpRequest } from '../types/api';

interface AuthContextValue {
  user: SessionUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  signIn: (payload: LoginRequest) => Promise<void>;
  signUp: (payload: SignUpRequest) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
  refreshSession: () => Promise<string | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function applyToken(token: string | null, setToken: (value: string | null) => void, setUser: (value: SessionUser | null) => void) {
  setAccessToken(token);
  setToken(token);
  setUser(getUserFromToken(token));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessTokenState, setAccessTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const clearSession = useCallback(() => {
    applyToken(null, setAccessTokenState, setUser);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const response = await refreshTokens();
      const token = response?.access_token ?? null;
      applyToken(token, setAccessTokenState, setUser);
      return token;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    configureApiAuth({
      refresh: refreshSession,
      onUnauthorized: clearSession,
    });
  }, [refreshSession, clearSession]);

  useEffect(() => {
    let isMounted = true;

    void (async () => {
      try {
        await refreshSession();
      } finally {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [refreshSession]);

  const signIn = useCallback(async (payload: LoginRequest) => {
    const response = await signInRequest(payload);
    applyToken(response.access_token, setAccessTokenState, setUser);
  }, []);

  const signUp = useCallback(async (payload: SignUpRequest) => {
    const response = await signUpRequest(payload);
    applyToken(response.access_token, setAccessTokenState, setUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (accessTokenState) {
        await logoutRequest();
      }
    } finally {
      clearSession();
    }
  }, [accessTokenState, clearSession]);

  const hasRoleFn = useCallback(
    (...roles: Role[]) => {
      if (!user) return false;
      return hasAnyRole(user.roles, roles);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken: accessTokenState,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      signIn,
      signUp,
      logout,
      hasRole: hasRoleFn,
      refreshSession,
    }),
    [user, accessTokenState, isBootstrapping, signIn, signUp, logout, hasRoleFn, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
