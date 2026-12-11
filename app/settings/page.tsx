"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import { app } from "../lib/firebase";
import { getPlan, getPortalUrl, type Plan } from "../lib/subscription";

const DEMO_KEY = "demoEmail";

function SettingsSkeleton() {
  return (
    <div className="p-8 max-w-3xl mx-auto animate-pulse" aria-busy="true" aria-label="Loading settings">
      <div className="h-9 w-40 bg-gray-200 rounded mb-6" />
      <div className="h-5 w-48 bg-gray-200 rounded mb-2" />
      <div className="h-5 w-32 bg-gray-200 rounded mb-6" />
      <div className="h-5 w-24 bg-gray-200 rounded mb-2" />
      <div className="h-5 w-56 bg-gray-200 rounded mb-6" />
      <div className="h-10 w-36 bg-gray-200 rounded" />
    </div>
  );
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plan>("basic");

  const [showForm, setShowForm] = useState(false);
  const [formEmail, setFormEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(getAuth(app), async (user) => {
      if (!user) {
        const demo = localStorage.getItem(DEMO_KEY);
        if (demo) {
          setSignedIn(true);
          setIsGuest(false);
          setEmail(demo);
          setPlan("basic");
        } else {
          setSignedIn(false);
          setEmail(null);
          setPlan("basic");
        }
        setLoading(false);
        return;
      }

      setLoading(true);
      setSignedIn(true);

      if (user.isAnonymous) {
        setIsGuest(true);
        setEmail(null);
        setPlan("basic");
        setLoading(false);
        return;
      }

      setIsGuest(false);
      setEmail(user.email);
      setPlan(await getPlan(app));
      setLoading(false);
    });
    return unsub;
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem(DEMO_KEY, formEmail);
    setEmail(formEmail);
    setPlan("basic");
    setIsGuest(false);
    setSignedIn(true);
    setShowForm(false);
    setPassword("");
  }

  async function handleLogout() {
    localStorage.removeItem(DEMO_KEY);
    await signOut(getAuth(app));
    setSignedIn(false);
    setEmail(null);
    setIsGuest(false);
    setPlan("basic");
  }

  async function manage() {
    window.location.href = await getPortalUrl(app);
  }

  if (loading) return <SettingsSkeleton />;

  if (!signedIn) {
    return (
      <div className="p-8 max-w-3xl mx-auto text-center">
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
            <button type="submit" className="w-full bg-green-400 py-2 rounded">
              Login
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold border-b pb-4 mb-6">Settings</h1>

      <h2 className="font-semibold">Your Subscription plan</h2>
      <p className="mb-2">{plan}</p>
      {plan === "basic" && (
        <Link
          href="/choose-plan"
          className="inline-block bg-green-400 px-6 py-2 rounded mb-6"
        >
          Upgrade
        </Link>
      )}
      {plan !== "basic" && (
        <button
          onClick={manage}
          className="block bg-green-400 px-6 py-2 rounded mb-6"
        >
          Manage subscription
        </button>
      )}

      <h2 className="font-semibold">Email</h2>
      <p className="mb-6">{isGuest ? "Guest" : email}</p>

      <button onClick={handleLogout} className="border px-6 py-2 rounded">
        Log out
      </button>
    </div>
  );
}