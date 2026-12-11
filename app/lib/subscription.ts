import type { FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";

export type Plan = "basic" | "premium" | "premium-plus";

export const PRICE_IDS = {
  premium: process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM!,
  "premium-plus": process.env.NEXT_PUBLIC_STRIPE_PRICE_PLUS!,
};

export function getCheckoutUrl(app: FirebaseApp, priceId: string): Promise<string> {
  const uid = getAuth(app).currentUser?.uid;
  if (!uid) return Promise.reject(new Error("You must be logged in."));
  const db = getFirestore(app);

  return addDoc(collection(db, "customers", uid, "checkout_sessions"), {
    price: priceId,
    success_url: `${window.location.origin}/settings`,
    cancel_url: `${window.location.origin}/choose-plan`,
  }).then(
    (ref) =>
      new Promise<string>((resolve, reject) => {
        const unsub = onSnapshot(ref, (snap) => {
          const data = snap.data() as
            | { url?: string; error?: { message: string } }
            | undefined;
          if (data?.error) {
            unsub();
            reject(new Error(data.error.message));
          } else if (data?.url) {
            unsub();
            resolve(data.url);
          }
        });
      })
  );
}

export async function getPortalUrl(app: FirebaseApp): Promise<string> {
  const fn = httpsCallable(
    getFunctions(app, "us-central1"),
    "ext-firestore-stripe-payments-createPortalLink"
  );
  const { data } = await fn({ returnUrl: `${window.location.origin}/settings` });
  return (data as { url: string }).url;
}

export function getPlan(app: FirebaseApp): Promise<Plan> {
  const auth = getAuth(app);
  const db = getFirestore(app);

  return new Promise<Plan>((resolve) => {
    const stopAuth = onAuthStateChanged(auth, (fbUser) => {
      stopAuth();
      if (!fbUser) return resolve("basic");

      const q = query(
        collection(db, "customers", fbUser.uid, "subscriptions"),
        where("status", "in", ["trialing", "active"])
      );
      const stopSubs = onSnapshot(
        q,
        (snap) => {
          stopSubs();
          const plans = snap.docs.map((d) => {
            const s = d.data() as {
              role?: string;
              items?: { price?: { id?: string } }[];
            };
            const priceId = s.items?.[0]?.price?.id;
            if (priceId === PRICE_IDS["premium-plus"] || s.role === "premium-plus")
              return "premium-plus";
            return "premium";
          });
          if (plans.includes("premium-plus")) resolve("premium-plus");
          else if (plans.length) resolve("premium");
          else resolve("basic");
        },
        () => resolve("basic")
      );
    });
  });
}