"use client";

import { useState } from "react";
import { FaFileAlt, FaSeedling, FaHandshake } from "react-icons/fa";
import { useAuth } from "../components/AuthContext";
import { ChoosePlanSkeleton } from "../components/SkeletonLoading";

const PLANS = [
  {
    id: "premium-plus" as const,
    name: "Premium Plus Yearly",
    price: "$99.99/year",
    note: "7-day free trial included",
    button: "Start your free 7-day trial",
    footer: "Cancel your trial at any time before it ends, and you won't be charged.",
  },
  {
    id: "premium" as const,
    name: "Premium Monthly",
    price: "$9.99/month",
    note: "No trial included",
    button: "Start your first month",
    footer: "30-day money back guarantee, no questions asked.",
  },
];

const FEATURES = [
  { icon: <FaFileAlt />, bold: "Key ideas in few min", rest: " with many books to read" },
  { icon: <FaSeedling />, bold: "3 million", rest: " people growing with Summarist everyday" },
  { icon: <FaHandshake />, bold: "Precise recommendations", rest: " collections curated by experts" },
];

export default function ChoosePlanPage() {
  const { user, ready, openAuthModal } = useAuth();
  const [selected, setSelected] = useState<"premium" | "premium-plus">("premium-plus");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!ready) return <ChoosePlanSkeleton />;

  const plan = PLANS.find((p) => p.id === selected)!;

  const buy = async (choice: "premium" | "premium-plus") => {
    if (!user || user.guest) return openAuthModal();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: choice === "premium-plus" ? "yearly" : "monthly",
          email: user.email,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Checkout failed");
      window.location.assign(data.url);
    } catch {
      setError("Could not start checkout. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#032b41]">
      <section className="mx-auto max-w-[1522px] overflow-hidden rounded-b-[300px] bg-[#032b41] px-6 pt-[50px] text-center text-white">
        <h1 className="mx-auto max-w-[850px] text-[40px] font-bold leading-[1.2] sm:text-[48px]">
          Get unlimited access to many amazing books to read
        </h1>
        <p className="mt-12 text-xl">
          Turn ordinary moments into amazing learning opportunities
        </p>
        <div className="mx-auto mt-10 flex h-[285px] w-[340px] items-end justify-center overflow-hidden rounded-t-full bg-white">
          <img
            src="/assets/pricing-top.png"
            alt=""
            className="h-full w-full object-contain object-bottom"
          />
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-[1022px] grid-cols-1 gap-10 px-6 text-center sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.bold} className="flex flex-col items-center">
            <div className="text-[56px] text-[#032b41]">{f.icon}</div>
            <p className="mt-4 text-base leading-relaxed text-[#394547]">
              <span className="font-bold text-[#032b41]">{f.bold}</span>
              {f.rest}
            </p>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-12 flex max-w-[640px] flex-col items-center px-6 pb-24">
        <div className="flex w-full flex-col gap-4">
          {PLANS.map((p) => {
            const active = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`flex w-full cursor-pointer items-center gap-4 rounded border-2 bg-[#f1f6f4] p-5 text-left transition-colors hover:bg-[#e1ebe8] ${
                  active ? "border-[#2bd97c]" : "border-[#bac8ce]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    active ? "border-[#2bd97c]" : "border-[#032b41]"
                  }`}
                >
                  {active && <span className="h-2.5 w-2.5 rounded-full bg-[#2bd97c]" />}
                </span>
                <span>
                  <span className="block text-lg font-bold">{p.name}</span>
                  <span className="block text-xl font-bold">{p.price}</span>
                  <span className="block text-sm text-[#394547]">{p.note}</span>
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => buy(selected)}
          disabled={loading}
          className="mt-8 h-12 w-[300px] max-w-full cursor-pointer rounded bg-[#2bd97c] text-base font-medium text-[#032b41] transition-colors hover:bg-[#20ba68] disabled:opacity-60"
        >
          {loading ? "Redirecting..." : plan.button}
        </button>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <p className="mt-4 text-center text-xs text-[#6b757b]">{plan.footer}</p>
      </section>
    </div>
  );
}