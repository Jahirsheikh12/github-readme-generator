import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userId: v.id("users"),
    status: v.string(),
    commitSha: v.optional(v.string()),
    commitUrl: v.optional(v.string()),
    repository: v.optional(v.string()),
    targetPath: v.optional(v.string()),
    mode: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("publishLogs", {
      userId: args.userId,
      status: args.status,
      commitSha: args.commitSha,
      commitUrl: args.commitUrl,
      repository: args.repository,
      targetPath: args.targetPath,
      mode: args.mode,
      error: args.error,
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
      .query("publishLogs")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 10);
  },
});
