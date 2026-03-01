import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

/** Vytvorí post z produktu (obchodu) – volané pri Share na Preview */
export const createFromProduct = mutation({
  args: {
    userId: v.id("users"),
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");
    if (product.userId !== args.userId) throw new Error("Unauthorized");
    const rawTitle = (product as { postTitle?: string }).postTitle?.trim() || product.title?.trim() || "";
    const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const title = escape(rawTitle);
    const description = product.description?.trim() || "";
    const content = title ? `<p><strong>${title}</strong></p>${description}` : description || " ";
    const mediaUrls = product.thumbnail ? [product.thumbnail] : undefined;
    const pollOpts = (product as { poll?: string[] }).poll?.filter(Boolean) ?? [];
    const poll =
      pollOpts.length >= 2
        ? {
            choices: pollOpts.map((text) => ({ text })),
            durationDays: 1,
            durationHours: 0,
            durationMinutes: 0,
          }
        : undefined;
    const now = Date.now();
    return await ctx.db.insert("posts", {
      userId: args.userId,
      content,
      mediaUrls,
      poll,
      productId: args.productId,
      createdAt: now,
    });
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    content: v.string(),
    mediaUrls: v.optional(v.array(v.string())), // storage IDs z uploadu
    poll: v.optional(v.object({
      choices: v.array(v.object({
        text: v.string(),
        imageStorageId: v.optional(v.string()),
      })),
      durationDays: v.number(),
      durationHours: v.number(),
      durationMinutes: v.number(),
    })),
    scheduledAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (!args.content.trim()) throw new Error("Content is required");
    const now = Date.now();
    return await ctx.db.insert("posts", {
      userId: args.userId,
      content: args.content.trim(),
      mediaUrls: args.mediaUrls,
      poll: args.poll,
      scheduledAt: args.scheduledAt,
      createdAt: now,
    });
  },
});

export const remove = mutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, args) => {
    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");
    await ctx.db.delete(args.postId);
  },
});

/** Zoznam postov používateľa pre sekciu Created na profile */
export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(100);
    const now = Date.now();
    const visible = posts.filter((p) => !p.scheduledAt || p.scheduledAt <= now);
    const withMedia = await Promise.all(
      visible.map(async (post) => {
        const storageIds = post.mediaUrls?.length ? post.mediaUrls : [];
        const mediaUrls =
          storageIds.length
            ? (await Promise.all(storageIds.map((id) => ctx.storage.getUrl(id as Id<"_storage">)))).filter((url): url is string => url != null)
            : undefined;
        return {
          _id: post._id,
          userId: post.userId,
          content: post.content,
          mediaUrls,
          poll: post.poll,
          createdAt: post.createdAt,
        };
      })
    );
    return withMedia;
  },
});

export const listForFeed = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_created")
      .order("desc")
      .take(100);
    const visible = posts.filter((p) => {
      if (p.scheduledAt && p.scheduledAt > now) return false;
      if ((p as { productId?: Id<"products"> }).productId) return false;
      if (typeof p.content === "string" && p.content.trimStart().startsWith("<p><strong>")) return false;
      return true;
    });
    const withAuthors = await Promise.all(
      visible.slice(0, 50).map(async (post) => {
        const user = await ctx.db.get(post.userId);
        const storageIds = post.mediaUrls?.length ? post.mediaUrls : [];
        const mediaUrls = storageIds.length
          ? (await Promise.all(storageIds.map((id) => ctx.storage.getUrl(id as Id<"_storage">)))).filter((url): url is string => url != null)
          : undefined;
        const poll = post.poll
          ? {
              ...post.poll,
              choices: await Promise.all(
                post.poll.choices.map(async (c: { text?: string; imageStorageId?: string } | string) => {
                  if (typeof c === "string") return { text: c, imageUrl: undefined };
                  return {
                    text: c.text ?? "",
                    imageUrl: c.imageStorageId
                      ? await ctx.storage.getUrl(c.imageStorageId as Id<"_storage">)
                      : undefined,
                  };
                })
              ),
            }
          : undefined;
        const avatarUrl = user?.avatar ? await ctx.storage.getUrl(user.avatar as Id<"_storage">) : null;
        return {
          _id: post._id,
          userId: post.userId,
          content: post.content,
          mediaUrls,
          poll,
          scheduledAt: post.scheduledAt,
          createdAt: post.createdAt,
          author: user
            ? { name: user.name ?? "User", email: user.email, username: user.username, avatarUrl: avatarUrl ?? undefined }
            : null,
        };
      })
    );
    return withAuthors;
  },
});
