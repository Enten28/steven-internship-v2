"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../components/AuthContext";

function SettingsSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading settings">
      <div className="mx-auto max-w-[1022px] px-4 py-8 md:px-6">
        <div className="h-9 w-40 bg-gray-200 rounded mb-6" />
        <div className="h-5 w-48 bg-gray-200 rounded mb-2" />
        <div className="h-5 w-32 bg-gray-200 rounded mb-6" />
        <div className="h-5 w-24 bg-gray-200 rounded mb-2" />
        <div className="h-5 w-56 bg-gray-200 rounded mb-6" />
        <div className="h-10 w-36 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, ready, login, logout } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formEmail, setFormEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <SettingsSkeleton />;

  if (!user) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      const err = await login(formEmail.trim(), password);
      if (err) {
        setError(err);
        return;
      }
      setShowForm(false);
      setPassword("");
    };

    return (
      <div>
        <div className="mx-auto max-w-[1022px] px-4 py-8 text-center md:px-6">
          <h1 className="text-3xl font-bold border-b pb-4 mb-8 text-left">Settings</h1>
          <Image
            src="/assets/login.png"
            alt="Login"
            width={320}
            height={320}
            className="mx-auto mb-4"
          />
          <p className="font-semibold mb-4">
            Log in to your account to see your details.
          </p>

          {!showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="bg-green-400 px-8 py-2 rounded"
            >
              Login
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="mx-auto max-w-xs space-y-3">
              <input
                type="email"
                placeholder="Email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full border rounded px-3 py-2"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded px-3 py-2"
                required
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" className="w-full bg-green-400 py-2 rounded">
                Login
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const plan = user.plan;

  return (
    <div>
      <div className="mx-auto max-w-[1022px] px-4 py-8 md:px-6">
        <h1 className="text-3xl font-bold border-b pb-4 mb-6">Settings</h1>

        <h2 className="font-semibold">Your Subscription plan</h2>
        <p className="mb-2">{plan}</p>
        {plan !== "premium-plus" && (
          <Link
            href="/choose-plan"
            className="inline-block bg-green-400 px-6 py-2 rounded mb-6"
          >
            Upgrade
          </Link>
        )}

        <h2 className="font-semibold">Email</h2>
        {user.guest ? (
          <p className="mb-6">Guest</p>
        ) : (
          <a href={`mailto:${user.email}`} className="text-blue-600 underline block mb-6">
            {user.email}
          </a>
        )}

        <button type="button" onClick={logout} className="border px-6 py-2 rounded">
          Log out
        </button>
      </div>
    </div>
  );
}