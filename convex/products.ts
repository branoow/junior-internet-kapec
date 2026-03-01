import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// List products for the currently authenticated user (for sidebar: hide "Create a business" if any)
export const listForCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("products")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .take(100);
  },
});

// List products
export const list = query({
  args: {
    limit: v.optional(v.number()),
    category: v.optional(v.string()),
    userId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    if (args.category) {
      const products = await ctx.db
        .query("products")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .filter((q) => q.eq(q.field("isActive"), true))
        .order("desc")
        .take(args.limit ?? 50);
      return products;
    } else if (args.userId) {
      const products = await ctx.db
        .query("products")
        .withIndex("by_user", (q) => q.eq("userId", args.userId!))
        .filter((q) => q.eq(q.field("isActive"), true))
        .order("desc")
        .take(args.limit ?? 50);
      return products;
    }

    const products = await ctx.db
      .query("products")
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .take(args.limit ?? 50);

    return products;
  },
});

// Get product by ID
export const get = query({
  args: { id: v.id("products") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create product (requires Convex Auth)
export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    price: v.number(),
    type: v.union(
      v.literal("DIGITAL_PRODUCT"),
      v.literal("COURSE"),
      v.literal("MEMBERSHIP"),
      v.literal("TEMPLATE"),
      v.literal("EBOOK"),
      v.literal("PRESET")
    ),
    category: v.string(),
    thumbnail: v.optional(v.string()),
    files: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");
    if (user.role !== "CREATOR" && user.role !== "ADMIN") {
      throw new Error("Only creators can create products");
    }

    const now = Date.now();

    return await ctx.db.insert("products", {
      userId: user._id,
      title: args.title,
      description: args.description,
      price: args.price,
      type: args.type,
      category: args.category,
      thumbnail: args.thumbnail,
      files: args.files ?? [],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Create product by userId (for app using simpleAuth / localStorage – real-time sync across browsers)
export const createWithUserId = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    type: v.union(
      v.literal("DIGITAL_PRODUCT"),
      v.literal("COURSE"),
      v.literal("MEMBERSHIP"),
      v.literal("TEMPLATE"),
      v.literal("EBOOK"),
      v.literal("PRESET")
    ),
    category: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    files: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");
    if (user.role !== "CREATOR" && user.role !== "ADMIN") {
      throw new Error("Only creators can create products");
    }
    const now = Date.now();
    return await ctx.db.insert("products", {
      userId: args.userId,
      title: args.title,
      description: args.description ?? "",
      price: args.price ?? 0,
      type: args.type,
      category: args.category ?? "",
      thumbnail: args.thumbnail,
      files: args.files ?? [],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Update product
export const update = mutation({
  args: {
    id: v.id("products"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    category: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    files: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const product = await ctx.db.get(args.id);
    if (!product) throw new Error("Product not found");

    const user = await ctx.db.get(userId);
    if (product.userId !== user?._id && user?.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    return await ctx.db.patch(args.id, {
      ...(args.title !== undefined && { title: args.title }),
      ...(args.description !== undefined && { description: args.description }),
      ...(args.price !== undefined && { price: args.price }),
      ...(args.category !== undefined && { category: args.category }),
      ...(args.thumbnail !== undefined && { thumbnail: args.thumbnail }),
      ...(args.files !== undefined && { files: args.files }),
      ...(args.isActive !== undefined && { isActive: args.isActive }),
      updatedAt: Date.now(),
    });
  },
});

// Update product by userId (for app using simpleAuth – real-time sync)
export const updateWithUserId = mutation({
  args: {
    id: v.id("products"),
    userId: v.id("users"),
    title: v.optional(v.string()),
    postTitle: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    category: v.optional(v.string()),
    thumbnail: v.optional(v.union(v.string(), v.null())),
    files: v.optional(v.array(v.string())),
    poll: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.id);
    if (!product) throw new Error("Product not found");
    if (product.userId !== args.userId) throw new Error("Unauthorized");
    const thumbnailPatch =
      args.thumbnail === undefined
        ? {}
        : args.thumbnail === null
          ? { thumbnail: undefined }
          : { thumbnail: args.thumbnail };
    return await ctx.db.patch(args.id, {
      ...(args.title !== undefined && { title: args.title }),
      ...(args.postTitle !== undefined && { postTitle: args.postTitle }),
      ...(args.description !== undefined && { description: args.description }),
      ...(args.price !== undefined && { price: args.price }),
      ...(args.category !== undefined && { category: args.category }),
      ...thumbnailPatch,
      ...(args.files !== undefined && { files: args.files }),
      ...(args.poll !== undefined && { poll: args.poll }),
      ...(args.isActive !== undefined && { isActive: args.isActive }),
      updatedAt: Date.now(),
    });
  },
});

// Delete product
export const remove = mutation({
  args: { id: v.id("products") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const product = await ctx.db.get(args.id);
    if (!product) throw new Error("Product not found");

    const user = await ctx.db.get(userId);
    if (product.userId !== user?._id && user?.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.id);
  },
});

// Delete all products (stores) for a user – pre jednorazové vymazanie obchodov (a, j, skuska atď.)
export const removeAllForUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    for (const p of products) {
      await ctx.db.delete(p._id);
    }
    return products.length;
  },
});
