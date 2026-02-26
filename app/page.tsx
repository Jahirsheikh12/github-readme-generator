import Image from "next/image";
import { getServerSession } from "next-auth";
import { Activity, GitBranch, Sparkles, Stars } from "lucide-react";

import { AuthControls } from "@/components/auth-controls";
import { MarketingLanding } from "@/components/marketing-landing";
import { ReadmeBuilder } from "@/components/readme-builder";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";
import {
  normalizePersonaMode,
  normalizeReadmeStyle,
  normalizeReadmeTheme,
} from "@/lib/readme-preferences";
import type { PersonaMode, ReadmeTheme } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return <MarketingLanding />;
  }

  const dashboard = await getDashboardData(session.user.githubId);

  if (!dashboard) {
    return (
      <main className="premium-grid mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
        <Card className="spotlight w-full max-w-xl">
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

  const initialStyle = normalizeReadmeStyle(dashboard.profile?.selectedStyle);
  const initialPersonaMode: PersonaMode = normalizePersonaMode(
    dashboard.profile?.personaMode,
  );
  const initialTheme: ReadmeTheme = normalizeReadmeTheme(dashboard.profile?.theme);

  return (
    <main className="premium-grid relative min-h-screen px-4 py-5 md:px-8">
      <div className="mx-auto w-full max-w-[1400px] space-y-5">
        {/* Dashboard Header */}
        <section className="spotlight relative overflow-hidden rounded-2xl border border-border/40 bg-card/60 p-5 shadow-[0_8px_40px_-16px_oklch(0_0_0_/_0.5)] backdrop-blur-xl md:p-6">
          {/* Ambient glow orbs */}
          <div className="pointer-events-none absolute -right-24 -top-20 h-52 w-52 rounded-full bg-[oklch(0.82_0.12_75_/_0.06)] blur-[60px]" />
          <div className="pointer-events-none absolute -left-12 bottom-0 h-32 w-32 rounded-full bg-[oklch(0.65_0.14_265_/_0.06)] blur-[50px]" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {dashboard.user.avatarUrl ? (
                <Image
                  src={dashboard.user.avatarUrl as string}
                  alt="GitHub avatar"
                  width={48}
                  height={48}
                  className="rounded-xl border border-border/30 ring-2 ring-primary/10"
                />
              ) : null}
              <div>
                <div className="flex items-center gap-2">
                  <GitBranch className="size-4 text-primary" />
                  <p className="section-title text-xl tracking-tight">README Studio</p>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">@{dashboard.user.username as string}</p>
              </div>
            </div>
            <AuthControls />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Activity,
                label: "Contributions",
                value: dashboard.latestFacts?.totalContributions ?? 0,
              },
              {
                icon: Stars,
                label: "Total Stars",
                value: dashboard.latestFacts?.totalStars ?? 0,
              },
              {
                icon: Sparkles,
                label: "Pinned Repos",
                value: dashboard.latestFacts?.pinnedRepos.length ?? 0,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border/30 bg-muted/20 p-3.5 backdrop-blur-sm"
                >
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground font-medium">
                    <Icon className="size-3.5 text-primary" />
                    {stat.label}
                  </p>
                  <p className="section-title text-2xl text-foreground">{stat.value}</p>
                </div>
              );
            })}
          </div>
        </section>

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
      </div>
    </main>
  );
}
