import { useState, useEffect } from "react";

const AUTH_KEY = "tvca_auth_session";
const SESSION_DURATION = 2 * 60 * 60 * 1000; // 2 horas em milliseconds

interface AuthState {
  isAuthenticated: boolean;
  expiresAt: number | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const now = Date.now();
        if (parsed.expiresAt && now < parsed.expiresAt) {
          return { isAuthenticated: true, expiresAt: parsed.expiresAt };
        }
      } catch (error) {
        // Invalid stored data, ignore
      }
    }
    return { isAuthenticated: false, expiresAt: null };
  });

  // Verificar expiração da sessão periodicamente
  useEffect(() => {
    const interval = setInterval(() => {
      if (authState.isAuthenticated && authState.expiresAt) {
        const now = Date.now();
        if (now >= authState.expiresAt) {
          logout();
        }
      }
    }, 60000); // Verificar a cada minuto

    return () => clearInterval(interval);
  }, [authState]);

  const login = async (password: string): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        const expiresAt = Date.now() + SESSION_DURATION;
        const newState = { isAuthenticated: true, expiresAt };
        setAuthState(newState);
        localStorage.setItem(AUTH_KEY, JSON.stringify(newState));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro no login:", error);
      return false;
    }
  };

  const logout = () => {
    setAuthState({ isAuthenticated: false, expiresAt: null });
    localStorage.removeItem(AUTH_KEY);
  };

  const getTimeUntilExpiration = (): number => {
    if (!authState.expiresAt) return 0;
    return Math.max(0, authState.expiresAt - Date.now());
  };

  const getRemainingTimeFormatted = (): string => {
    const remaining = getTimeUntilExpiration();
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return {
    isAuthenticated: authState.isAuthenticated,
    login,
    logout,
    getTimeUntilExpiration,
    getRemainingTimeFormatted,
  };
}