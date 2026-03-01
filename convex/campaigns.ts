import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.string(),
    category: v.string(),
    thumbnailStorageId: v.optional(v.string()),
    budget: v.number(),
    platforms: v.array(v.string()),
    rewardPer1kViews: v.number(),
    minPayout: v.number(),
    maxPayout: v.number(),
    requirements: v.array(v.string()),
    requireSpecificSounds: v.boolean(),
    requireApplication: v.boolean(),
    requireDemographicsScreenshot: v.boolean(),
    showOnDiscoverPage: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("campaigns", {
      userId: args.userId,
      name: args.name.trim() || "Untitled Campaign",
      description: args.description?.trim(),
      type: args.type,
      category: args.category,
      thumbnailStorageId: args.thumbnailStorageId,
      budget: args.budget,
      platforms: args.platforms,
      rewardPer1kViews: args.rewardPer1kViews,
      minPayout: args.minPayout,
      maxPayout: args.maxPayout,
      requirements: args.requirements,
      requireSpecificSounds: args.requireSpecificSounds,
      requireApplication: args.requireApplication,
      requireDemographicsScreenshot: args.requireDemographicsScreenshot,
      showOnDiscoverPage: args.showOnDiscoverPage,
      status: "ACTIVE",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("campaigns")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const remove = mutation({
  args: { campaignId: v.id("campaigns"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const campaign = await ctx.db.get(args.campaignId);
    if (!campaign) throw new Error("Campaign not found");
    if (campaign.userId !== args.userId) throw new Error("Not allowed to delete this campaign");
    await ctx.db.delete(args.campaignId);
  },
});
