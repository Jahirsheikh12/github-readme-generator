import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    token: v.string(),
    title: v.string(),
    markdown: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("publicShares")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, {
        title: args.title,
        markdown: args.markdown,
        createdAt: Date.now(),
      });
      return existing._id;
    }

    return ctx.db.insert("publicShares", {
      userId: args.userId,
      token: args.token,
      title: args.title,
      markdown: args.markdown,
      createdAt: Date.now(),
    });
  },
});

export const getByToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("publicShares")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
  },
});

export const listByUserId = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("publicShares")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 10);
  },
});
