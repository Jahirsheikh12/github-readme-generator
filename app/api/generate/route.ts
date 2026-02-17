import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { GithubApiError, fetchGithubFacts } from "@/lib/github";
import { createDefaultBlocks, scoreReadme, type ReadmeStyle, renderMarkdown } from "@/lib/readme";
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
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rateLimit.retryAfterMs / 1000)),
          },
        },
      );
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await request.json().catch(() => ({}))) as {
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
    };

    const selectedStyle =
      payload.selectedStyle === "default" ||
      payload.selectedStyle === "minimal" ||
      payload.selectedStyle === "detailed"
        ? payload.selectedStyle
        : "default";
    const personaMode: PersonaMode =
      payload.personaMode === "recruiter" ? "recruiter" : "developer";
    const theme: ReadmeTheme =
      payload.theme === "aiBuilder" ||
      payload.theme === "frontend" ||
      payload.theme === "devrel" ||
      payload.theme === "founder" ||
      payload.theme === "engineer"
        ? payload.theme
        : "engineer";
    const brandKit = payload.brandKit;
    const syncTarget = payload.syncTarget;
    const refreshSchedule = payload.refreshSchedule;
    const onboarding = payload.onboarding;
    const designTokens = payload.designTokens;
    const layoutOptions = payload.layoutOptions;
    const repoSummaryMode: RepoSummaryMode =
      payload.repoSummaryMode === "business" ||
      payload.repoSummaryMode === "simple" ||
      payload.repoSummaryMode === "recruiter" ||
      payload.repoSummaryMode === "technical"
        ? payload.repoSummaryMode
        : "technical";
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
    if (error instanceof GithubApiError) {
      return NextResponse.json(
        { error: `GitHub request failed: ${error.message}` },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected error",
      },
      { status: 500 },
    );
  }
}
