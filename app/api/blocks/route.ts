import { NextRequest, NextResponse } from "next/server";

import {
  badRequestResponse,
  handleApiError,
  parseJsonBody,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import {
  normalizePersonaMode,
  normalizeReadmeStyle,
  normalizeReadmeTheme,
  normalizeRepoSummaryMode,
  type ReadmeStyle,
} from "@/lib/readme-preferences";
import { scoreReadme, renderMarkdown } from "@/lib/readme";
import type {
  AssetLibraryItem,
  BrandKit,
  GithubFacts,
  LayoutOptions,
  OnboardingProfile,
  PersonaMode,
  ReadmeBlock,
  ReadmeTheme,
  ReadmeVariant,
  RefreshSchedule,
  RepoSummaryMode,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

function normalizeBlocks(input: unknown): ReadmeBlock[] {
  if (!Array.isArray(input)) {
    throw new Error("Invalid blocks payload");
  }

  return input.map((raw, index) => {
    const block = raw as Partial<ReadmeBlock>;

    if (!block.type || !block.title || typeof block.content !== "string") {
      throw new Error(`Invalid block at index ${index}`);
    }

    return {
      id: typeof block.id === "string" ? block.id : `${block.type}-${index}`,
      type: block.type,
      title: block.title,
      enabled: Boolean(block.enabled),
      variant:
        block.variant === "minimal" || block.variant === "detailed"
          ? block.variant
          : "default",
      locked: Boolean(block.locked),
      content: block.content,
    };
  });
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "blocks", 40, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      blocks?: unknown;
      selectedStyle?: ReadmeStyle;
      facts?: GithubFacts;
      personaMode?: PersonaMode;
      theme?: ReadmeTheme;
      brandKit?: BrandKit;
      syncTarget?: SyncTarget;
      refreshSchedule?: RefreshSchedule;
      onboarding?: OnboardingProfile;
      designTokens?: ThemeDesigner;
      layoutOptions?: LayoutOptions;
      repoSummaryMode?: RepoSummaryMode;
      variants?: ReadmeVariant[];
      assets?: AssetLibraryItem[];
      versionLabel?: string;
      versionTags?: string[];
    } | null>(request, null);

    if (!payload?.blocks) {
      return badRequestResponse("Missing blocks payload");
    }

    const blocks = normalizeBlocks(payload.blocks);
    const selectedStyle = normalizeReadmeStyle(payload.selectedStyle);
    const personaMode = normalizePersonaMode(payload.personaMode);
    const theme = normalizeReadmeTheme(payload.theme);
    const repoSummaryMode = normalizeRepoSummaryMode(payload.repoSummaryMode);

    const convex = getConvexClient();
    const latestGeneration = await convex.query(convexFunctions.generations.latestByUserId, {
      userId: context.user._id,
    });

    const facts = payload.facts ?? (latestGeneration?.facts as GithubFacts | undefined);
    if (!facts) {
      return badRequestResponse("No GitHub facts available. Generate README first.");
    }

    const markdown = renderMarkdown(blocks, {
      designTokens: payload.designTokens,
      layoutOptions: payload.layoutOptions,
    });
    const score = scoreReadme(markdown, blocks, personaMode);

    await convex.mutation(convexFunctions.profiles.upsert, {
      userId: context.user._id,
      selectedStyle,
      personaMode,
      theme,
      brandKit: payload.brandKit,
      syncTarget: payload.syncTarget,
      refreshSchedule: payload.refreshSchedule,
      onboarding: payload.onboarding,
      designTokens: payload.designTokens,
      layoutOptions: payload.layoutOptions,
      repoSummaryMode,
      variants: payload.variants,
      assets: payload.assets,
      blocks,
      lastGeneratedMd: markdown,
      lastScore: score.score,
    });

    const generationId = await convex.mutation(convexFunctions.generations.create, {
      userId: context.user._id,
      facts,
      generatedMd: markdown,
      score: score.score,
      label: payload.versionLabel,
      tags: payload.versionTags,
    });

    return NextResponse.json({
      blocks,
      markdown,
      score: score.score,
      suggestions: score.suggestions,
      categories: score.categories,
      generationId,
      savedAt: Date.now(),
    });
  } catch (error) {
    return handleApiError(error, "Unexpected error");
  }
}
