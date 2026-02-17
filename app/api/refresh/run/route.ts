import { NextRequest, NextResponse } from "next/server";

import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { decryptAccessToken } from "@/lib/crypto";
import { fetchGithubFacts, publishReadmeSync } from "@/lib/github";
import {
  computeNextScheduleRun,
  createDefaultBlocks,
  renderMarkdown,
  scoreReadme,
  type ReadmeStyle,
} from "@/lib/readme";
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

function isAuthorized(request: NextRequest) {
  const configuredSecret = process.env.REFRESH_CRON_SECRET ?? process.env.CRON_SECRET;
  if (!configuredSecret) {
    return false;
  }

  const header = request.headers.get("authorization");
  return header === `Bearer ${configuredSecret}`;
}

async function runRefresh() {
  const now = Date.now();
  const convex = getConvexClient();
  const dueProfiles = (await convex.query(convexFunctions.profiles.listDueSchedules, {
    now,
    limit: 20,
  })) as Array<{
    _id: string;
    userId: string;
    selectedStyle?: string;
    personaMode?: string;
    theme?: string;
    brandKit?: BrandKit;
    syncTarget?: SyncTarget;
    refreshSchedule?: RefreshSchedule;
    onboarding?: OnboardingProfile;
    designTokens?: ThemeDesigner;
    layoutOptions?: LayoutOptions;
    repoSummaryMode?: RepoSummaryMode;
    variants?: ReadmeVariant[];
    assets?: AssetLibraryItem[];
  }>;

  let refreshed = 0;
  let published = 0;
  const failures: Array<{ userId: string; error: string }> = [];

  for (const profile of dueProfiles) {
    try {
      const user = await convex.query(convexFunctions.users.getById, {
        userId: profile.userId as never,
      });
      if (!user?.accessTokenEnc) {
        throw new Error("Missing encrypted GitHub token.");
      }

      const token = decryptAccessToken(user.accessTokenEnc as string);
      const personaMode: PersonaMode =
        profile.personaMode === "recruiter" ? "recruiter" : "developer";
      const theme: ReadmeTheme =
        profile.theme === "aiBuilder" ||
        profile.theme === "frontend" ||
        profile.theme === "devrel" ||
        profile.theme === "founder" ||
        profile.theme === "engineer"
          ? profile.theme
          : "engineer";
      const selectedStyle: ReadmeStyle =
        profile.selectedStyle === "minimal" ||
        profile.selectedStyle === "detailed" ||
        profile.selectedStyle === "default"
          ? profile.selectedStyle
          : "default";
      const schedule = profile.refreshSchedule;
      if (!schedule) {
        continue;
      }

      const facts = await fetchGithubFacts(token);
      const blocks = createDefaultBlocks(facts, selectedStyle, {
        personaMode,
        theme,
        brandKit: profile.brandKit ?? null,
        onboarding: profile.onboarding,
        designTokens: profile.designTokens,
        layoutOptions: profile.layoutOptions,
        repoSummaryMode: profile.repoSummaryMode,
      });
      const markdown = renderMarkdown(blocks, {
        designTokens: profile.designTokens,
        layoutOptions: profile.layoutOptions,
      });
      const quality = scoreReadme(markdown, blocks, personaMode);
      const nextRunAt = computeNextScheduleRun(schedule, now + 1_000);

      await convex.mutation(convexFunctions.profiles.upsert, {
        userId: profile.userId as never,
        selectedStyle,
        personaMode,
        theme,
        brandKit: profile.brandKit,
        syncTarget: profile.syncTarget,
        refreshSchedule: {
          ...schedule,
          lastRunAt: now,
          nextRunAt,
        },
        onboarding: profile.onboarding,
        designTokens: profile.designTokens,
        layoutOptions: profile.layoutOptions,
        repoSummaryMode: profile.repoSummaryMode,
        variants: profile.variants,
        assets: profile.assets,
        blocks,
        lastGeneratedMd: markdown,
        lastScore: quality.score,
      });

      await convex.mutation(convexFunctions.generations.create, {
        userId: profile.userId as never,
        facts,
        generatedMd: markdown,
        score: quality.score,
        label: "Scheduled Refresh",
        tags: ["automation", theme, personaMode],
      });

      refreshed += 1;

      if (schedule.autoPublish) {
        const publishResult = await publishReadmeSync(
          token,
          user.username as string,
          markdown,
          profile.syncTarget,
        );
        await convex.mutation(convexFunctions.publishLogs.create, {
          userId: profile.userId as never,
          status: "success",
          commitSha: publishResult.commitSha,
          commitUrl: publishResult.commitUrl,
          repository: publishResult.repository.fullName,
          targetPath: publishResult.targetPath,
          mode: publishResult.mode,
        });
        published += 1;
      }
    } catch (error) {
      failures.push({
        userId: String(profile.userId),
        error: error instanceof Error ? error.message : "Unknown refresh failure",
      });
    }
  }

  return NextResponse.json({
    refreshed,
    published,
    failures,
    checkedAt: now,
  });
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return runRefresh();
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return runRefresh();
}
