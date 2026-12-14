import Stripe from "stripe";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ plan: "basic" });

    const customers = await stripe.customers.list({ email, limit: 10 });

    for (const customer of customers.data) {
      const subs = await stripe.subscriptions.list({
        customer: customer.id,
        status: "all",
        limit: 10,
      });
      const live = subs.data.find(
        (s) => s.status === "active" || s.status === "trialing"
      );
      if (live) {
        const priceId = live.items.data[0]?.price.id;
        const plan =
          priceId === process.env.STRIPE_PRICE_YEARLY ? "premium-plus" : "premium";
        return NextResponse.json({ plan });
      }
    }
    return NextResponse.json({ plan: "basic" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ plan: "basic" });
  }
}