import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// List orders
export const list = query({
  args: {
    userId: v.optional(v.id("users")),
    status: v.optional(
      v.union(
        v.literal("PENDING"),
        v.literal("COMPLETED"),
        v.literal("FAILED"),
        v.literal("REFUNDED")
      )
    ),
  },
  handler: async (ctx, args) => {
    if (args.userId) {
      return await ctx.db
        .query("orders")
        .withIndex("by_user", (q) => q.eq("userId", args.userId!))
        .order("desc")
        .collect();
    } else if (args.status) {
      return await ctx.db
        .query("orders")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
    }

    return await ctx.db.query("orders").order("desc").collect();
  },
});

// Get order by ID
export const get = query({
  args: { id: v.id("orders") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create order
export const create = mutation({
  args: {
    productId: v.id("products"),
    amount: v.number(),
    platformFee: v.number(),
    creatorPayout: v.number(),
    stripePaymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    const now = Date.now();

    return await ctx.db.insert("orders", {
      userId: user._id,
      productId: args.productId,
      amount: args.amount,
      status: "PENDING",
      platformFee: args.platformFee,
      creatorPayout: args.creatorPayout,
      stripePaymentIntentId: args.stripePaymentIntentId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Update order status
export const updateStatus = mutation({
  args: {
    id: v.id("orders"),
    status: v.union(
      v.literal("PENDING"),
      v.literal("COMPLETED"),
      v.literal("FAILED"),
      v.literal("REFUNDED")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found");

    // Only allow admin or the order owner to update
    const user = await ctx.db.get(userId);
    if (order.userId !== user?._id && user?.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    return await ctx.db.patch(args.id, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});
