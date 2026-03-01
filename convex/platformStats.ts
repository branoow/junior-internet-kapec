import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const DEFAULTS = { madeByPeople: 0, usersOnFlodly: 0 };

/** Real-time štatistiky pre Create a business – MADE BY PEOPLE a USERS ON FLODLY */
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("platformStats").first();
    if (!doc) return DEFAULTS;
    return {
      madeByPeople: doc.madeByPeople,
      usersOnFlodly: doc.usersOnFlodly,
    };
  },
});

/** Aktualizácia štatistík (napr. admin alebo cron) – voliteľné */
export const setStats = mutation({
  args: {
    madeByPeople: v.number(),
    usersOnFlodly: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("platformStats").first();
    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        madeByPeople: args.madeByPeople,
        usersOnFlodly: args.usersOnFlodly,
        updatedAt: now,
      });
      return existing._id;
    }
    return await ctx.db.insert("platformStats", {
      madeByPeople: args.madeByPeople,
      usersOnFlodly: args.usersOnFlodly,
      updatedAt: now,
    });
  },
});
