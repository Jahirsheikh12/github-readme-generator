import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

const blockValidator = v.object({
  id: v.string(),
  type: v.union(
    v.literal("header"),
    v.literal("about"),
    v.literal("techStack"),
    v.literal("featuredProjects"),
    v.literal("stats"),
    v.literal("links"),
    v.literal("custom"),
  ),
  title: v.string(),
  enabled: v.boolean(),
  variant: v.string(),
  locked: v.boolean(),
  content: v.string(),
});

const designTokensValidator = v.object({
  spacing: v.number(),
  headingStyle: v.string(),
  badgeStyle: v.string(),
  dividerStyle: v.string(),
  cardStyle: v.string(),
});

const layoutOptionsValidator = v.object({
  mode: v.string(),
  statsAside: v.boolean(),
});

const variantValidator = v.object({
  id: v.string(),
  name: v.string(),
  selectedStyle: v.string(),
  personaMode: v.string(),
  theme: v.string(),
  blocks: v.array(blockValidator),
  markdown: v.string(),
  updatedAt: v.number(),
});

const assetValidator = v.object({
  id: v.string(),
  title: v.string(),
  content: v.string(),
  createdAt: v.number(),
});

export const upsert = mutation({
  args: {
    userId: v.id("users"),
    selectedStyle: v.string(),
    personaMode: v.optional(v.string()),
    theme: v.optional(v.string()),
    brandKit: v.optional(
      v.object({
        accentColor: v.string(),
        fontFamily: v.string(),
        logoUrl: v.optional(v.string()),
        tagline: v.optional(v.string()),
      }),
    ),
    syncTarget: v.optional(
      v.object({
        repository: v.string(),
        path: v.string(),
        mode: v.string(),
      }),
    ),
    refreshSchedule: v.optional(
      v.object({
        enabled: v.boolean(),
        frequency: v.string(),
        weekday: v.number(),
        dayOfMonth: v.number(),
        hourUtc: v.number(),
        autoPublish: v.boolean(),
        nextRunAt: v.optional(v.number()),
        lastRunAt: v.optional(v.number()),
      }),
    ),
    onboarding: v.optional(
      v.object({
        goal: v.string(),
        tone: v.string(),
        audience: v.string(),
        completedAt: v.optional(v.number()),
      }),
    ),
    designTokens: v.optional(designTokensValidator),
    layoutOptions: v.optional(layoutOptionsValidator),
    repoSummaryMode: v.optional(v.string()),
    variants: v.optional(v.array(variantValidator)),
    assets: v.optional(v.array(assetValidator)),
    blocks: v.array(blockValidator),
    lastGeneratedMd: v.optional(v.string()),
    lastScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        selectedStyle: args.selectedStyle,
        personaMode: args.personaMode,
        theme: args.theme,
        brandKit: args.brandKit,
        syncTarget: args.syncTarget,
        refreshSchedule: args.refreshSchedule,
        onboarding: args.onboarding,
        designTokens: args.designTokens,
        layoutOptions: args.layoutOptions,
        repoSummaryMode: args.repoSummaryMode,
        variants: args.variants,
        assets: args.assets,
        blocks: args.blocks,
        lastGeneratedMd: args.lastGeneratedMd,
        lastScore: args.lastScore,
        updatedAt: now,
      });
      return existing._id;
    }

    return ctx.db.insert("profiles", {
      userId: args.userId,
      selectedStyle: args.selectedStyle,
      personaMode: args.personaMode,
      theme: args.theme,
      brandKit: args.brandKit,
      syncTarget: args.syncTarget,
      refreshSchedule: args.refreshSchedule,
      onboarding: args.onboarding,
      designTokens: args.designTokens,
      layoutOptions: args.layoutOptions,
      repoSummaryMode: args.repoSummaryMode,
      variants: args.variants,
      assets: args.assets,
      blocks: args.blocks,
      lastGeneratedMd: args.lastGeneratedMd,
      lastScore: args.lastScore,
      updatedAt: now,
    });
  },
});

export const getByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const listDueSchedules = query({
  args: {
    now: v.number(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db.query("profiles").collect();
    return rows
      .filter((profile) => {
        const schedule = profile.refreshSchedule;
        if (!schedule || !schedule.enabled) {
          return false;
        }
        if (typeof schedule.nextRunAt !== "number") {
          return false;
        }
        return schedule.nextRunAt <= args.now;
      })
      .slice(0, args.limit ?? 25);
  },
});

export const updateRefreshSchedule = mutation({
  args: {
    userId: v.id("users"),
    refreshSchedule: v.object({
      enabled: v.boolean(),
      frequency: v.string(),
      weekday: v.number(),
      dayOfMonth: v.number(),
      hourUtc: v.number(),
      autoPublish: v.boolean(),
      nextRunAt: v.optional(v.number()),
      lastRunAt: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();

    if (!existing) {
      return null;
    }

    await ctx.db.patch(existing._id, {
      refreshSchedule: args.refreshSchedule,
      updatedAt: Date.now(),
    });

    return existing._id;
  },
});
