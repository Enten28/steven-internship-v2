"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AiOutlineUser, AiOutlineClose } from "react-icons/ai";
import { useAuth } from "./AuthContext";
import "../summarist.css";

type View = "login" | "register";

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { login, register, loginAsGuest, loginWithGoogle, resetPassword } =
    useAuth();
  const router = useRouter();
  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
    setInfo(null);
  };

  const finish = () => {
    onClose();
    router.push("/for-you");
  };

  const run = async (fn: () => Promise<string | null>) => {
    setError(null);
    setInfo(null);
    setBusy(true);
    const err = await fn();
    setBusy(false);
    if (err === null) finish();
    else if (err) setError(err);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    run(() =>
      isRegister ? register(trimmed, password) : login(trimmed, password)
    );
  };

  const guest = () => run(loginAsGuest);
  const google = () => run(loginWithGoogle);

  const forgot = async () => {
    setError(null);
    setInfo(null);
    const err = await resetPassword(email);
    if (err) setError(err);
    else setInfo("Password reset email sent. Check your inbox.");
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
            disabled={busy}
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
            onClick={google}
            disabled={busy}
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
            {info && <p className="auth__info">{info}</p>}

            <button
              type="submit"
              className="auth__btn auth__btn--submit"
              disabled={busy}
            >
              {isRegister ? "Sign up" : "Login"}
            </button>
          </form>

          {!isRegister && (
            <p className="auth__forgot" onClick={forgot} role="button">
              Forgot your password?
            </p>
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