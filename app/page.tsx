import Image from "next/image";
import { getServerSession } from "next-auth";

import { AuthControls } from "@/components/auth-controls";
import { ReadmeBuilder } from "@/components/readme-builder";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";
import type { ReadmeStyle } from "@/lib/readme";
import type { PersonaMode, ReadmeTheme } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-8">
        <Card className="w-full border-0 bg-gradient-to-br from-lime-50 via-white to-emerald-100 shadow-xl ring-1 ring-lime-200/60">
          <CardHeader className="space-y-3">
            <CardTitle className="text-2xl font-bold text-zinc-900">
              GitHub Profile README Generator
            </CardTitle>
            <CardDescription className="max-w-2xl text-sm text-zinc-700">
              Build, customize, preview, and publish a production-ready GitHub profile README using
              your real GitHub data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 text-xs text-zinc-700 md:grid-cols-2">
              <p>• GitHub OAuth login with encrypted token storage.</p>
              <p>• Block-based live editor with drag and drop ordering.</p>
              <p>• GitHub-compatible markdown preview and score suggestions.</p>
              <p>• One-click publish to your username/username repository.</p>
            </div>
            <AuthControls />
          </CardContent>
        </Card>
      </main>
    );
  }

  const dashboard = await getDashboardData(session.user.githubId);

  if (!dashboard) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>GitHub account not initialized</CardTitle>
            <CardDescription>
              Sign out and sign in again to re-run OAuth provisioning.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AuthControls />
          </CardContent>
        </Card>
      </main>
    );
  }

  const initialStyle =
    dashboard.profile?.selectedStyle === "minimal" ||
    dashboard.profile?.selectedStyle === "detailed" ||
    dashboard.profile?.selectedStyle === "default"
      ? (dashboard.profile.selectedStyle as ReadmeStyle)
      : "default";
  const initialPersonaMode: PersonaMode =
    dashboard.profile?.personaMode === "recruiter" ? "recruiter" : "developer";
  const initialTheme: ReadmeTheme =
    dashboard.profile?.theme === "aiBuilder" ||
    dashboard.profile?.theme === "frontend" ||
    dashboard.profile?.theme === "devrel" ||
    dashboard.profile?.theme === "founder" ||
    dashboard.profile?.theme === "engineer"
      ? dashboard.profile.theme
      : "engineer";

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1200px] space-y-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/60 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          {dashboard.user.avatarUrl ? (
            <Image
              src={dashboard.user.avatarUrl as string}
              alt="GitHub avatar"
              width={40}
              height={40}
              className="rounded-full ring-1 ring-border"
            />
          ) : null}
          <div>
            <h1 className="text-sm font-semibold">GitHub Profile README Generator</h1>
            <p className="text-xs text-muted-foreground">@{dashboard.user.username as string}</p>
          </div>
        </div>
        <AuthControls />
      </div>

      <ReadmeBuilder
        initialStyle={initialStyle}
        initialPersonaMode={initialPersonaMode}
        initialTheme={initialTheme}
        initialBrandKit={dashboard.profile?.brandKit ?? null}
        initialSyncTarget={dashboard.profile?.syncTarget ?? null}
        initialRefreshSchedule={dashboard.profile?.refreshSchedule ?? null}
        initialOnboarding={dashboard.profile?.onboarding ?? null}
        initialDesignTokens={dashboard.profile?.designTokens ?? null}
        initialLayoutOptions={dashboard.profile?.layoutOptions ?? null}
        initialRepoSummaryMode={dashboard.profile?.repoSummaryMode ?? "technical"}
        initialVariants={dashboard.profile?.variants ?? []}
        initialAssets={dashboard.profile?.assets ?? []}
        initialShares={dashboard.shares ?? []}
        initialBlocks={dashboard.profile?.blocks ?? []}
        initialMarkdown={
          dashboard.profile?.lastGeneratedMd ?? dashboard.generations[0]?.generatedMd ?? ""
        }
        initialFacts={dashboard.latestFacts}
        initialGenerations={dashboard.generations}
        initialPublishLogs={dashboard.publishLogs}
      />
    </main>
  );
}
