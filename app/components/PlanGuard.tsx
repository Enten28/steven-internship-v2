"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

export default function PlanGuard({ children }: { children: ReactNode }) {
  const { user, ready, openAuthModal } = useAuth();
  const router = useRouter();
  const plan = user?.plan ?? "basic";
  const allowed = !!user && plan !== "basic";

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace("/for-you");
      openAuthModal();
    } else if (plan === "basic") {
      router.replace("/choose-plan");
    }
  }, [ready, user, plan, router, openAuthModal]);

  if (!ready || !allowed) return null;
  return <>{children}</>;
}