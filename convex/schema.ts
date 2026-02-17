import { defineSchema, defineTable } from "convex/server";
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

export default defineSchema({
  users: defineTable({
    githubId: v.string(),
    username: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    email: v.optional(v.string()),
    bio: v.optional(v.string()),
    accessTokenEnc: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_githubId", ["githubId"])
    .index("by_username", ["username"]),

  profiles: defineTable({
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
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  generations: defineTable({
    userId: v.id("users"),
    facts: v.any(),
    generatedMd: v.string(),
    score: v.optional(v.number()),
    label: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    createdAt: v.number(),
  }).index("by_userId_createdAt", ["userId", "createdAt"]),

  publishLogs: defineTable({
    userId: v.id("users"),
    status: v.string(),
    commitSha: v.optional(v.string()),
    commitUrl: v.optional(v.string()),
    repository: v.optional(v.string()),
    targetPath: v.optional(v.string()),
    mode: v.optional(v.string()),
    error: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),

  publicShares: defineTable({
    userId: v.id("users"),
    token: v.string(),
    title: v.string(),
    markdown: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_token", ["token"]),
});
