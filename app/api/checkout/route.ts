import Stripe from "stripe";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { plan, email } = await req.json();
    const yearly = plan === "yearly";
    const origin = new URL(req.url).origin;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price: yearly
            ? process.env.STRIPE_PRICE_YEARLY!
            : process.env.STRIPE_PRICE_MONTHLY!,
          quantity: 1,
        },
      ],
      customer_email: email || undefined,
      subscription_data: yearly ? { trial_period_days: 7 } : undefined,
      success_url: `${origin}/for-you`,
      cancel_url: `${origin}/choose-plan`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}