import { NextRequest, NextResponse } from "next/server";

import {
  handleGithubApiError,
  parseJsonBody,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { fetchGithubFacts } from "@/lib/github";
import {
  normalizePersonaMode,
  normalizeReadmeStyle,
  normalizeReadmeTheme,
  normalizeRepoSummaryMode,
  type ReadmeStyle,
} from "@/lib/readme-preferences";
import { createDefaultBlocks, scoreReadme, renderMarkdown } from "@/lib/readme";
import type {
  AssetLibraryItem,
  BrandKit,
  LayoutOptions,
  OnboardingProfile,
  PersonaMode,
  ReadmeTheme,
  ReadmeVariant,
  RefreshSchedule,
  RepoSummaryMode,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "generate", 20, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      selectedStyle?: ReadmeStyle;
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
    }>(request, {});

    const selectedStyle = normalizeReadmeStyle(payload.selectedStyle);
    const personaMode = normalizePersonaMode(payload.personaMode);
    const theme = normalizeReadmeTheme(payload.theme);
    const brandKit = payload.brandKit;
    const syncTarget = payload.syncTarget;
    const refreshSchedule = payload.refreshSchedule;
    const onboarding = payload.onboarding;
    const designTokens = payload.designTokens;
    const layoutOptions = payload.layoutOptions;
    const repoSummaryMode = normalizeRepoSummaryMode(payload.repoSummaryMode);
    const variants = payload.variants ?? [];
    const assets = payload.assets ?? [];

    const token = decryptAccessToken(context.user.accessTokenEnc as string);
    const facts = await fetchGithubFacts(token);

    const blocks = createDefaultBlocks(facts, selectedStyle, {
      personaMode,
      theme,
      brandKit,
      onboarding,
      designTokens,
      layoutOptions,
      repoSummaryMode,
    });
    const markdown = renderMarkdown(blocks, {
      designTokens,
      layoutOptions,
    });
    const score = scoreReadme(markdown, blocks, personaMode);

    const convex = getConvexClient();
    await convex.mutation(convexFunctions.profiles.upsert, {
      userId: context.user._id,
      selectedStyle,
      personaMode,
      theme,
      brandKit,
      syncTarget,
      refreshSchedule,
      onboarding,
      designTokens,
      layoutOptions,
      repoSummaryMode,
      variants,
      assets,
      blocks,
      lastGeneratedMd: markdown,
      lastScore: score.score,
    });

    const generationId = await convex.mutation(convexFunctions.generations.create, {
      userId: context.user._id,
      facts,
      generatedMd: markdown,
      score: score.score,
      label: "Generated",
      tags: [theme, personaMode],
    });

    return NextResponse.json({
      facts,
      blocks,
      markdown,
      score: score.score,
      suggestions: score.suggestions,
      categories: score.categories,
      generationId,
      generatedAt: Date.now(),
    });
  } catch (error) {
    return handleGithubApiError(error, "GitHub request failed", "Unexpected error");
  }
}
