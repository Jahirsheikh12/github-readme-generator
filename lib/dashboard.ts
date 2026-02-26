import "server-only";

import { getConvexClient } from "@/lib/convex-client";
import type {
  ConvexGenerationDoc,
  ConvexPublicShareDoc,
  ConvexProfileDoc,
  ConvexPublishLogDoc,
  ConvexUserDoc,
} from "@/lib/convex-docs";
import { convexFunctions } from "@/lib/convex-functions";
import {
  normalizePersonaMode,
  normalizeReadmeStyle,
  normalizeReadmeTheme,
  normalizeRepoSummaryMode,
} from "@/lib/readme-preferences";
import type {
  AssetLibraryItem,
  BrandKit,
  GenerationSnapshot,
  LayoutOptions,
  OnboardingProfile,
  PublishSnapshot,
  ShareSnapshot,
  RefreshSchedule,
  ReadmeBlock,
  ReadmeVariant,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

export async function getDashboardData(githubId: string) {
  const convex = getConvexClient();

  const user = (await convex.query(convexFunctions.users.getByGithubId, {
    githubId,
  })) as ConvexUserDoc | null;

  if (!user) {
    return null;
  }

  const [profile, generations, latestGeneration, publishLogs, shares] = await Promise.all([
    convex.query(convexFunctions.profiles.getByUserId, {
      userId: user._id,
    }),
    convex.query(convexFunctions.generations.listByUserId, {
      userId: user._id,
      limit: 20,
    }),
    convex.query(convexFunctions.generations.latestByUserId, {
      userId: user._id,
    }),
    convex.query(convexFunctions.publishLogs.listByUserId, {
      userId: user._id,
      limit: 10,
    }),
    convex.query(convexFunctions.publicShares.listByUserId, {
      userId: user._id,
      limit: 10,
    }),
  ]);

  const typedProfile = profile as ConvexProfileDoc | null;
  const typedGenerations: GenerationSnapshot[] = (
    (generations ?? []) as ConvexGenerationDoc[]
  ).map((generation) => ({
    _id: generation._id,
    generatedMd: generation.generatedMd,
    score: generation.score,
    label: generation.label,
    tags: generation.tags,
    createdAt: generation.createdAt,
  }));

  const typedLatestGeneration = latestGeneration as ConvexGenerationDoc | null;
  const typedPublishLogs: PublishSnapshot[] = ((publishLogs ?? []) as ConvexPublishLogDoc[]).map(
    (log) => ({
      _id: log._id,
      status: log.status,
      commitSha: log.commitSha,
      commitUrl: log.commitUrl,
      repository: log.repository,
      targetPath: log.targetPath,
      mode: log.mode as "direct" | "pull_request" | undefined,
      error: log.error,
      createdAt: log.createdAt,
    }),
  );
  const typedShares: ShareSnapshot[] = ((shares ?? []) as ConvexPublicShareDoc[]).map((share) => ({
    token: share.token,
    title: share.title,
    markdown: share.markdown,
    createdAt: share.createdAt,
  }));

  return {
    user,
    latestFacts: typedLatestGeneration?.facts ?? null,
    profile: typedProfile
      ? {
          selectedStyle: normalizeReadmeStyle(typedProfile.selectedStyle),
          personaMode: normalizePersonaMode(typedProfile.personaMode),
          theme: normalizeReadmeTheme(typedProfile.theme),
          brandKit: (typedProfile.brandKit as BrandKit | undefined) ?? null,
          syncTarget: (typedProfile.syncTarget as SyncTarget | undefined) ?? null,
          refreshSchedule: (typedProfile.refreshSchedule as RefreshSchedule | undefined) ?? null,
          onboarding: (typedProfile.onboarding as OnboardingProfile | undefined) ?? null,
          designTokens: (typedProfile.designTokens as ThemeDesigner | undefined) ?? null,
          layoutOptions: (typedProfile.layoutOptions as LayoutOptions | undefined) ?? null,
          repoSummaryMode: normalizeRepoSummaryMode(typedProfile.repoSummaryMode),
          variants: (typedProfile.variants as ReadmeVariant[] | undefined) ?? [],
          assets: (typedProfile.assets as AssetLibraryItem[] | undefined) ?? [],
          blocks: typedProfile.blocks as ReadmeBlock[],
          lastGeneratedMd: typedProfile.lastGeneratedMd,
          lastScore: typedProfile.lastScore,
          updatedAt: typedProfile.updatedAt,
        }
      : null,
    generations: typedGenerations,
    publishLogs: typedPublishLogs,
    shares: typedShares,
  };
}
