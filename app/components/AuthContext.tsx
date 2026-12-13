"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AuthModal from "./AuthModal";

export type Plan = "basic" | "premium" | "premium-plus";

export type User = {
  email: string;
  guest: boolean;
  plan: Plan;
};

type StoredUser = { password: string; plan: Plan };
type UserMap = Record<string, StoredUser>;

type AuthContextType = {
  user: User | null;
  ready: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => string | null;
  register: (email: string, password: string) => string | null;
  loginAsGuest: () => void;
  logout: () => void;
  setPlan: (plan: Plan) => void;
};

const USERS_KEY = "summarist_users";
const SESSION_KEY = "summarist_session";

function readUsers(): UserMap {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeUsers(users: UserMap) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function writeSession(user: User | null) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      setUser(null);
    }
    setReady(true);
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signIn = useCallback((email: string, password: string) => {
    const key = email.trim().toLowerCase();
    if (!key) return "Please enter an email.";
    if (!password) return "Please enter a password.";

    const users = readUsers();
    if (!users[key]) {
      users[key] = { password, plan: "basic" };
      writeUsers(users);
    }

    const next: User = { email: key, guest: false, plan: users[key].plan };
    setUser(next);
    writeSession(next);
    return null;
  }, []);

  const loginAsGuest = useCallback(() => {
    const next: User = { email: "guest", guest: true, plan: "basic" };
    setUser(next);
    writeSession(next);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    writeSession(null);
  }, []);

  const setPlan = useCallback((plan: Plan) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, plan };
      writeSession(next);
      if (!prev.guest) {
        const users = readUsers();
        users[prev.email] = {
          password: users[prev.email]?.password ?? "",
          plan,
        };
        writeUsers(users);
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        login: signIn,
        register: signIn,
        loginAsGuest,
        logout,
        setPlan,
      }}
    >
      {children}
      {authModalOpen && <AuthModal onClose={closeAuthModal} />}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}