import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-01-28.clover",
});

// Create Stripe Connect account
export async function createConnectedAccount(email: string) {
  return await stripe.accounts.create({
    type: "express",
    country: "SK",
    email,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
  });
}

// Create checkout session with platform fee
export async function createCheckoutSession({
  productId,
  productName,
  amount,
  creatorStripeAccountId,
  platformFee,
  successUrl,
  cancelUrl,
}: {
  productId: string;
  productName: string;
  amount: number;
  creatorStripeAccountId?: string;
  platformFee: number;
  successUrl: string;
  cancelUrl: string;
}) {
  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: {
            name: productName,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: successUrl,
    cancel_url: cancelUrl,
  };

  // If creator has Stripe Connect account, use application fee
  if (creatorStripeAccountId) {
    sessionParams.payment_intent_data = {
      application_fee_amount: Math.round(platformFee * 100),
      transfer_data: {
        destination: creatorStripeAccountId,
      },
    };
  }

  return await stripe.checkout.sessions.create(sessionParams);
}
