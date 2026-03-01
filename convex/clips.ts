import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// List clip requests
export const listRequests = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("OPEN"),
        v.literal("IN_PROGRESS"),
        v.literal("REVIEW"),
        v.literal("COMPLETED"),
        v.literal("CANCELLED")
      )
    ),
    userId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("clipRequests")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
    } else if (args.userId) {
      return await ctx.db
        .query("clipRequests")
        .withIndex("by_user", (q) => q.eq("userId", args.userId!))
        .order("desc")
        .collect();
    }

    return await ctx.db.query("clipRequests").order("desc").collect();
  },
});

// Get clip request by ID
export const getRequest = query({
  args: { id: v.id("clipRequests") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create clip request
export const createRequest = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    platforms: v.array(
      v.union(
        v.literal("TIKTOK"),
        v.literal("YOUTUBE_SHORTS"),
        v.literal("INSTAGRAM_REELS"),
        v.literal("FACEBOOK_REELS")
      )
    ),
    budget: v.number(),
    deadline: v.number(),
    requirements: v.object({
      style: v.optional(v.string()),
      targetAudience: v.optional(v.string()),
      callToAction: v.optional(v.string()),
      brandGuidelines: v.optional(v.string()),
    }),
    rawFootage: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    const now = Date.now();

    return await ctx.db.insert("clipRequests", {
      userId: user._id,
      title: args.title,
      description: args.description,
      platforms: args.platforms,
      budget: args.budget,
      deadline: args.deadline,
      requirements: args.requirements,
      rawFootage: args.rawFootage,
      status: "OPEN",
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Submit clip
export const submitClip = mutation({
  args: {
    requestId: v.id("clipRequests"),
    videoUrl: v.string(),
    thumbnail: v.optional(v.string()),
    duration: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    const now = Date.now();

    const clipId = await ctx.db.insert("clips", {
      requestId: args.requestId,
      clipperId: user._id,
      videoUrl: args.videoUrl,
      thumbnail: args.thumbnail,
      duration: args.duration,
      status: "SUBMITTED",
      createdAt: now,
      updatedAt: now,
    });

    // Update request status
    await ctx.db.patch(args.requestId, {
      status: "REVIEW",
      updatedAt: now,
    });

    return clipId;
  },
});

// Review clip
export const reviewClip = mutation({
  args: {
    clipId: v.id("clips"),
    status: v.union(
      v.literal("APPROVED"),
      v.literal("REVISION_NEEDED"),
      v.literal("REJECTED")
    ),
    feedback: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const clip = await ctx.db.get(args.clipId);
    if (!clip) throw new Error("Clip not found");

    const request = await ctx.db.get(clip.requestId);
    if (!request) throw new Error("Request not found");

    const user = await ctx.db.get(userId);
    if (request.userId !== user?._id && user?.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const now = Date.now();

    await ctx.db.patch(args.clipId, {
      status: args.status,
      feedback: args.feedback,
      updatedAt: now,
    });

    // Update request status if approved
    if (args.status === "APPROVED") {
      await ctx.db.patch(clip.requestId, {
        status: "COMPLETED",
        updatedAt: now,
      });
    }

    return args.clipId;
  },
});

// List clips for a request
export const listClipsForRequest = query({
  args: { requestId: v.id("clipRequests") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("clips")
      .withIndex("by_request", (q) => q.eq("requestId", args.requestId))
      .order("desc")
      .collect();
  },
});
