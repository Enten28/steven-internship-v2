"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type Plan = "basic" | "premium" | "premium-plus";

type User = { email: string; guest: boolean; plan: Plan };

type AuthContextType = {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => string | null;
  register: (email: string, password: string) => string | null;
  loginAsGuest: () => void;
  logout: () => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "summarist_users";
const SESSION_KEY = "summarist_session";

function readUsers(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  } catch {
    return {};
  }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setUser({ ...parsed, plan: parsed.plan ?? "basic" });
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    setReady(true);
  }, []);

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const saveSession = (u: User | null) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // localStorage unavailable; session lasts until refresh
    }
  };

  const register = (email: string, password: string) => {
    const e = normalizeEmail(email);
    const users = readUsers();
    if (users[e]) return "An account with this email already exists.";
    users[e] = password;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    saveSession({ email: e, guest: false, plan: "basic" });
    return null;
  };

  const login = (email: string, password: string) => {
    const e = normalizeEmail(email);
    const users = readUsers();
    if (!users[e] || users[e] !== password)
      return "Incorrect email or password.";
    saveSession({ email: e, guest: false, plan: "basic" });
    return null;
  };

  const loginAsGuest = () =>
    saveSession({ email: "Guest", guest: true, plan: "basic" });

  const logout = () => saveSession(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        login,
        register,
        loginAsGuest,
        logout,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}