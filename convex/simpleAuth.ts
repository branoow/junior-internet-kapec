import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Simple hash function (for demo purposes - in production use bcrypt)
function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16) + "_" + password.length;
}

// Sign up - create new user
export const signUp = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      throw new Error("Používateľ s týmto emailom už existuje");
    }

    // Try to get user location from IP
    let location: string | undefined = undefined;
    try {
      const convexSiteUrl = process.env.CONVEX_SITE_URL || "http://localhost:3000";
      const response = await fetch(`${convexSiteUrl}/get-location`);
      if (response.ok) {
        const data = await response.json();
        location = data.location || undefined;
      }
    } catch (error) {
      console.log("Could not fetch location:", error);
      // Continue without location - it's optional
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: simpleHash(args.password),
      role: "CREATOR",
      stripeAccountStatus: "NOT_CONNECTED",
      location, // Add detected location
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return {
      success: true,
      userId,
      user: {
        id: userId,
        email: args.email,
        name: args.name,
      }
    };
  },
});

// Sign in - authenticate user
export const signIn = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new Error("Nesprávny email alebo heslo");
    }

    // Check password
    const passwordHash = simpleHash(args.password);
    if (user.passwordHash !== passwordHash) {
      throw new Error("Nesprávny email alebo heslo");
    }

    return {
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      }
    };
  },
});

// Get user by ID (for session validation)
export const getUserById = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Get image URLs if storage IDs exist
    const avatarUrl = user.avatar ? await ctx.storage.getUrl(user.avatar) : null;
    const coverImageUrl = user.coverImage ? await ctx.storage.getUrl(user.coverImage) : null;

    return {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      // Add profile fields
      username: user.username,
      bio: user.bio,
      location: user.location,
      socialLinks: user.socialLinks,
      avatarUrl,
      coverImageUrl,
      // Keep raw storage IDs if needed for updates (though we usually generate new ones)
      avatarStorageId: user.avatar,
      coverImageStorageId: user.coverImage,
      // Add createdAt for join date display
      createdAt: user.createdAt,
    };
  },
});
