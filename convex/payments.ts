import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

// Get earnings for current user
export const getEarnings = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    // Get all completed orders for products created by this user
    const products = await ctx.db
      .query("products")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const productIds = products.map((p) => p._id);

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_status", (q) => q.eq("status", "COMPLETED"))
      .collect();

    const userOrders = orders.filter((o) =>
      o.productId ? productIds.includes(o.productId) : false
    );

    const total = userOrders.reduce((sum, order) => sum + order.creatorPayout, 0);
    const platformFee = userOrders.reduce(
      (sum, order) => sum + order.platformFee,
      0
    );

    return {
      total,
      platformFee,
      ordersCount: userOrders.length,
    };
  },
});

// Create checkout session (will be called from frontend with Stripe)
export const createCheckoutSession = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    const creator = await ctx.db.get(product.userId);
    if (!creator) throw new Error("Creator not found");

    // Calculate platform fee (10%)
    const platformFeePercent = 0.1;
    const platformFee = Math.round(product.price * 100 * platformFeePercent);
    const creatorPayout = Math.round(product.price * 100 - platformFee);

    // Create order record
    const orderId = await ctx.db.insert("orders", {
      userId: userId,
      productId: args.productId,
      amount: product.price,
      status: "PENDING",
      platformFee: platformFee / 100,
      creatorPayout: creatorPayout / 100,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return {
      orderId,
      amount: product.price,
      platformFee: platformFee / 100,
      creatorPayout: creatorPayout / 100,
      creatorStripeAccountId: creator.stripeAccountId,
    };
  },
});

// Handle webhook (internal mutation)
export const handleWebhook = internalMutation({
  args: {
    type: v.string(),
    data: v.any(),
  },
  handler: async (ctx, args) => {
    // This will be called from http.ts webhook handler
    // Implementation depends on Stripe webhook events
    if (args.type === "payment_intent.succeeded") {
      const paymentIntent = args.data.object;
      // Find order by payment intent ID and update status
      const orders = await ctx.db
        .query("orders")
        .filter((q) =>
          q.eq(q.field("stripePaymentIntentId"), paymentIntent.id)
        )
        .collect();

      for (const order of orders) {
        await ctx.db.patch(order._id, {
          status: "COMPLETED",
          updatedAt: Date.now(),
        });
      }
    }
  },
});

// Request payout
export const requestPayout = mutation({
  args: {
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");
    if (!user.stripeAccountId) {
      throw new Error("Stripe account not connected");
    }

    const now = Date.now();

    return await ctx.db.insert("payouts", {
      creatorId: user._id,
      amount: args.amount,
      status: "PENDING",
      createdAt: now,
    });
  },
});
