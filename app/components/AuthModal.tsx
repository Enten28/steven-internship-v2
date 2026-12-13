"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AiOutlineUser, AiOutlineClose } from "react-icons/ai";
import { useAuth } from "./AuthContext";
import "../summarist.css";

type View = "login" | "register";

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { login, register, loginAsGuest } = useAuth();
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isRegister = view === "register";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const switchView = () => {
    setView(isRegister ? "login" : "register");
    setError(null);
  };

  const finish = () => {
    onClose();
    router.push("/for-you");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const err = isRegister
      ? register(trimmed, password)
      : login(trimmed, password);
    if (err) {
      setError(err);
      return;
    }
    finish();
  };

  const guest = () => {
    loginAsGuest();
    finish();
  };

  return (
    <div className="auth__overlay" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="auth__modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="auth__close"
          onClick={onClose}
          aria-label="Close"
        >
          <AiOutlineClose />
        </button>

        <div className="auth__body">
          <h2 className="auth__title">
            {isRegister ? "Sign up to Summarist" : "Log in to Summarist"}
          </h2>

          <button
            type="button"
            className="auth__btn auth__btn--guest"
            onClick={guest}
          >
            <span className="auth__btn-icon">
              <AiOutlineUser />
            </span>
            Login as a Guest
          </button>

          <div className="auth__or">or</div>

          <button
            type="button"
            className="auth__btn auth__btn--google"
            onClick={() => setError("Google login isn't set up yet.")}
          >
            <span className="auth__btn-icon auth__btn-icon--white">
              <img src="/assets/google.png" alt="" width={20} height={20} />
            </span>
            {isRegister ? "Sign up with Google" : "Login with Google"}
          </button>

          <div className="auth__or">or</div>

          <form onSubmit={submit} className="auth__form">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth__input"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth__input"
            />

            {error && <p className="auth__error">{error}</p>}

            <button type="submit" className="auth__btn auth__btn--submit">
              {isRegister ? "Sign up" : "Login"}
            </button>
          </form>

          {!isRegister && (
            <p className="auth__forgot">Forgot your password?</p>
          )}
        </div>

        <button type="button" className="auth__switch" onClick={switchView}>
          {isRegister
            ? "Already have an account? Log in"
            : "Don't have an account?"}
        </button>
      </div>
    </div>
  );
}