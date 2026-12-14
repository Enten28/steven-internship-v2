"use client";

import {
  createContext, useCallback, useContext, useEffect, useState, ReactNode,
} from "react";
import {
  onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signInAnonymously, signOut,
  GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../lib/firebase";

export type Plan = "basic" | "premium" | "premium-plus";

export type User = {
  uid: string;
  email: string;
  guest: boolean;
  plan: Plan;
};

type AuthContextType = {
  user: User | null;
  ready: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<string | null>;
  register: (email: string, password: string) => Promise<string | null>;
  loginAsGuest: () => Promise<string | null>;
  loginWithGoogle: () => Promise<string | null>;
  resetPassword: (email: string) => Promise<string | null>;
  logout: () => Promise<void>;
  setPlan: (plan: Plan) => void;
};

function errorMessage(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password, or no account exists for this email.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";
    default:
      return "Something went wrong. Please try again.";
  }
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fb) => {
      if (!fb) {
        setUser(null);
        setReady(true);
        return;
      }
      let plan: Plan = "basic";
      if (!fb.isAnonymous && fb.email) {
        try {
          const res = await fetch("/api/plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: fb.email }),
          });
          const data = await res.json();
          if (data.plan) plan = data.plan;
        } catch {}
      }
      setUser({
        uid: fb.uid,
        email: fb.email ?? "",
        guest: fb.isAnonymous,
        plan,
      });
      setReady(true);
    });
    return unsub;
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const login = useCallback(async (email: string, password: string) => {
    if (!email.trim()) return "Please enter an email.";
    if (!password) return "Please enter a password.";
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (e: any) {
      return errorMessage(e.code);
    }
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    if (!email.trim()) return "Please enter an email.";
    if (!password) return "Please enter a password.";
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (e: any) {
      return errorMessage(e.code);
    }
  }, []);

  const loginAsGuest = useCallback(async () => {
    try {
      await signInAnonymously(auth);
      return null;
    } catch (e: any) {
      return errorMessage(e.code);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      return null;
    } catch (e: any) {
      if (e.code === "auth/popup-closed-by-user") return "";
      return errorMessage(e.code);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!email.trim()) return "Enter your email above first.";
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return null;
    } catch (e: any) {
      return errorMessage(e.code);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const setPlan = useCallback((plan: Plan) => {
    setUser((prev) => (prev ? { ...prev, plan } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user, ready, authModalOpen, openAuthModal, closeAuthModal,
        login, register, loginAsGuest, loginWithGoogle, resetPassword,
        logout, setPlan,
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