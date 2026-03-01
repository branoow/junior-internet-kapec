import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    bio: v.optional(v.string()),
    location: v.optional(v.string()),
    avatar: v.optional(v.union(v.string(), v.null())),
    coverImage: v.optional(v.union(v.string(), v.null())),
    socialLinks: v.optional(v.array(v.object({
      platform: v.string(),
      url: v.string(),
      username: v.string()
    }))),
  },
  handler: async (ctx, args) => {
    const { userId, ...rest } = args;
    
    const updates: any = { ...rest };
    
    // If explicit null is passed, we want to delete the field
    // In Convex patch, undefined deletes the field
    if (args.avatar === null) updates.avatar = undefined;
    if (args.coverImage === null) updates.coverImage = undefined;
    
    await ctx.db.patch(userId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(userId);
  },
});
