import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    facts: v.any(),
    generatedMd: v.string(),
    score: v.optional(v.number()),
    label: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("generations", {
      userId: args.userId,
      facts: args.facts,
      generatedMd: args.generatedMd,
      score: args.score,
      label: args.label,
      tags: args.tags,
      createdAt: Date.now(),
    });
  },
});

export const listByUserId = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("generations")
      .withIndex("by_userId_createdAt", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 10);
  },
});

export const latestByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("generations")
      .withIndex("by_userId_createdAt", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(1);

    return rows[0] ?? null;
  },
});
