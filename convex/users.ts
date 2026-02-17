import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

export const upsert = mutation({
  args: {
    githubId: v.string(),
    username: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    email: v.optional(v.string()),
    bio: v.optional(v.string()),
    accessTokenEnc: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_githubId", (q) => q.eq("githubId", args.githubId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        username: args.username,
        name: args.name,
        avatarUrl: args.avatarUrl,
        email: args.email,
        bio: args.bio,
        accessTokenEnc: args.accessTokenEnc,
        updatedAt: now,
      });
      return existing._id;
    }

    return ctx.db.insert("users", {
      githubId: args.githubId,
      username: args.username,
      name: args.name,
      avatarUrl: args.avatarUrl,
      email: args.email,
      bio: args.bio,
      accessTokenEnc: args.accessTokenEnc,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getByGithubId = query({
  args: { githubId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("users")
      .withIndex("by_githubId", (q) => q.eq("githubId", args.githubId))
      .unique();
  },
});

export const getByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
  },
});

export const getById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db.get(args.userId);
  },
});
