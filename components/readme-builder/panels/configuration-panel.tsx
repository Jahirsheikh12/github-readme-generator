import type React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Copy,
  Download,
  GitBranch,
  Layers,
  Loader2,
  Palette,
  Save,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Tag,
  Timer,
  Zap,
} from "lucide-react";

import type { RepositoryOption } from "@/components/readme-builder/types";
import { SectionLabel } from "@/components/readme-builder/section-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  BrandKit,
  LayoutOptions,
  PersonaMode,
  ReadmeTheme,
  RefreshSchedule,
  RepoSummaryMode,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";
import type { ReadmeStyle } from "@/lib/readme";

type ConfigurationPanelProps = {
  selectedStyle: ReadmeStyle;
  setSelectedStyle: React.Dispatch<React.SetStateAction<ReadmeStyle>>;
  personaMode: PersonaMode;
  setPersonaMode: React.Dispatch<React.SetStateAction<PersonaMode>>;
  theme: ReadmeTheme;
  setTheme: React.Dispatch<React.SetStateAction<ReadmeTheme>>;
  repoSummaryMode: RepoSummaryMode;
  setRepoSummaryMode: React.Dispatch<React.SetStateAction<RepoSummaryMode>>;
  brandKit: BrandKit;
  setBrandKit: React.Dispatch<React.SetStateAction<BrandKit>>;
  designTokens: ThemeDesigner;
  setDesignTokens: React.Dispatch<React.SetStateAction<ThemeDesigner>>;
  layoutOptions: LayoutOptions;
  setLayoutOptions: React.Dispatch<React.SetStateAction<LayoutOptions>>;
  syncTarget: SyncTarget;
  setSyncTarget: React.Dispatch<React.SetStateAction<SyncTarget>>;
  repoOptions: RepositoryOption[];
  refreshSchedule: RefreshSchedule;
  setRefreshSchedule: React.Dispatch<React.SetStateAction<RefreshSchedule>>;
  versionLabel: string;
  setVersionLabel: React.Dispatch<React.SetStateAction<string>>;
  versionTagsInput: string;
  setVersionTagsInput: React.Dispatch<React.SetStateAction<string>>;
  disableBusy: boolean;
  isGenerating: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  isExportingPack: boolean;
  isCheckingLinks: boolean;
  isGeneratingSocial: boolean;
  markdown: string;
  blocksLength: number;
  onGenerate: () => Promise<void>;
  onSave: () => Promise<void>;
  onPublish: () => Promise<void>;
  onCopy: () => Promise<void>;
  onDownload: () => void;
  onExportPack: () => Promise<void>;
  onVerifyLinks: () => Promise<void>;
  onGenerateSocialPack: () => Promise<void>;
  statusMessage: string;
};

export function ConfigurationPanel({
  selectedStyle,
  setSelectedStyle,
  personaMode,
  setPersonaMode,
  theme,
  setTheme,
  repoSummaryMode,
  setRepoSummaryMode,
  brandKit,
  setBrandKit,
  designTokens,
  setDesignTokens,
  layoutOptions,
  setLayoutOptions,
  syncTarget,
  setSyncTarget,
  repoOptions,
  refreshSchedule,
  setRefreshSchedule,
  versionLabel,
  setVersionLabel,
  versionTagsInput,
  setVersionTagsInput,
  disableBusy,
  isGenerating,
  isSaving,
  isPublishing,
  isExportingPack,
  isCheckingLinks,
  isGeneratingSocial,
  markdown,
  blocksLength,
  onGenerate,
  onSave,
  onPublish,
  onCopy,
  onDownload,
  onExportPack,
  onVerifyLinks,
  onGenerateSocialPack,
  statusMessage,
}: ConfigurationPanelProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      <Card>
        <CardHeader>
          <SectionLabel icon={Settings2}>Configuration</SectionLabel>
          <CardTitle>Builder Controls</CardTitle>
          <CardDescription>Generate, personalize, and sync production README variants.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 md:grid-cols-4">
            {[
              {
                label: "Style",
                value: selectedStyle,
                setter: (value: string) => setSelectedStyle(value as ReadmeStyle),
                options: [
                  ["default", "Default"],
                  ["minimal", "Minimal"],
                  ["detailed", "Detailed"],
                ],
              },
              {
                label: "Persona",
                value: personaMode,
                setter: (value: string) => setPersonaMode(value as PersonaMode),
                options: [
                  ["developer", "Developer"],
                  ["recruiter", "Recruiter"],
                ],
              },
              {
                label: "Theme",
                value: theme,
                setter: (value: string) => setTheme(value as ReadmeTheme),
                options: [
                  ["engineer", "Engineer"],
                  ["aiBuilder", "AI Builder"],
                  ["frontend", "Frontend"],
                  ["devrel", "DevRel"],
                  ["founder", "Founder"],
                ],
              },
              {
                label: "Repo Summary",
                value: repoSummaryMode,
                setter: (value: string) => setRepoSummaryMode(value as RepoSummaryMode),
                options: [
                  ["technical", "Technical"],
                  ["business", "Business Impact"],
                  ["simple", "Simple"],
                  ["recruiter", "Recruiter Ready"],
                ],
              },
            ].map((control) => (
              <label key={control.label} className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">{control.label}</span>
                <select
                  value={control.value}
                  onChange={(event) => control.setter(event.target.value)}
                  disabled={disableBusy}
                >
                  {control.options.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-border/30 bg-muted/10 p-4">
            <SectionLabel icon={Palette}>Brand Kit</SectionLabel>
            <div className="grid gap-3 md:grid-cols-4">
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Accent Color</span>
                <Input
                  value={brandKit.accentColor}
                  onChange={(event) =>
                    setBrandKit((current) => ({ ...current, accentColor: event.target.value }))
                  }
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Font Family</span>
                <Input
                  value={brandKit.fontFamily}
                  onChange={(event) =>
                    setBrandKit((current) => ({ ...current, fontFamily: event.target.value }))
                  }
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Logo URL</span>
                <Input
                  value={brandKit.logoUrl ?? ""}
                  onChange={(event) =>
                    setBrandKit((current) => ({
                      ...current,
                      logoUrl: event.target.value || undefined,
                    }))
                  }
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Tagline</span>
                <Input
                  value={brandKit.tagline ?? ""}
                  onChange={(event) =>
                    setBrandKit((current) => ({
                      ...current,
                      tagline: event.target.value || undefined,
                    }))
                  }
                />
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border/30 bg-muted/10 p-4">
            <SectionLabel icon={Palette}>Theme Designer</SectionLabel>
            <div className="grid gap-3 md:grid-cols-5">
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Spacing</span>
                <Input
                  value={String(designTokens.spacing)}
                  onChange={(event) =>
                    setDesignTokens((current) => ({
                      ...current,
                      spacing: Math.max(1, Math.min(4, Number(event.target.value) || 2)),
                    }))
                  }
                />
              </label>
              {[
                {
                  label: "Heading",
                  key: "headingStyle" as const,
                  options: [
                    ["classic", "Classic"],
                    ["emoji", "Emoji"],
                    ["minimal", "Minimal"],
                  ],
                },
                {
                  label: "Badge",
                  key: "badgeStyle" as const,
                  options: [
                    ["flat", "Flat"],
                    ["forTheBadge", "For The Badge"],
                  ],
                },
                {
                  label: "Divider",
                  key: "dividerStyle" as const,
                  options: [
                    ["none", "None"],
                    ["line", "Line"],
                    ["spark", "Spark"],
                  ],
                },
                {
                  label: "Card",
                  key: "cardStyle" as const,
                  options: [
                    ["compact", "Compact"],
                    ["rich", "Rich"],
                  ],
                },
              ].map((control) => (
                <label key={control.key} className="space-y-1.5 text-xs text-muted-foreground">
                  <span className="font-medium">{control.label}</span>
                  <select
                    value={designTokens[control.key]}
                    onChange={(event) =>
                      setDesignTokens((current) => ({
                        ...current,
                        [control.key]: event.target.value,
                      }))
                    }
                  >
                    {control.options.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border/30 bg-muted/10 p-4">
            <SectionLabel icon={Layers}>Visual Layout</SectionLabel>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Layout Mode</span>
                <select
                  value={layoutOptions.mode}
                  onChange={(event) =>
                    setLayoutOptions((current) => ({
                      ...current,
                      mode: event.target.value as LayoutOptions["mode"],
                    }))
                  }
                >
                  <option value="single">Single Column</option>
                  <option value="split">Split Layout</option>
                  <option value="hero">Hero Layout</option>
                </select>
              </label>
              <div className="flex items-end">
                <Button
                  variant={layoutOptions.statsAside ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    setLayoutOptions((current) => ({
                      ...current,
                      statsAside: !current.statsAside,
                    }))
                  }
                >
                  {layoutOptions.statsAside ? "Stats Aside On" : "Stats Aside Off"}
                </Button>
              </div>
              <p className="flex items-end text-xs text-muted-foreground">
                Layout updates reflect instantly in preview.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border/30 bg-muted/10 p-4">
            <SectionLabel icon={GitBranch}>One-click Sync</SectionLabel>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Repository</span>
                <Input
                  value={syncTarget.repository}
                  onChange={(event) =>
                    setSyncTarget((current) => ({ ...current, repository: event.target.value }))
                  }
                  list="repo-options"
                  placeholder="owner/repo"
                />
                <datalist id="repo-options">
                  {repoOptions.map((repo) => (
                    <option key={repo.id} value={repo.fullName} />
                  ))}
                </datalist>
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Target Path</span>
                <Input
                  value={syncTarget.path}
                  onChange={(event) =>
                    setSyncTarget((current) => ({ ...current, path: event.target.value }))
                  }
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Sync Mode</span>
                <select
                  value={syncTarget.mode}
                  onChange={(event) =>
                    setSyncTarget((current) => ({
                      ...current,
                      mode: event.target.value as SyncTarget["mode"],
                    }))
                  }
                >
                  <option value="direct">Direct Commit</option>
                  <option value="pull_request">Create Pull Request</option>
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border/30 bg-muted/10 p-4">
            <div className="flex items-center justify-between">
              <SectionLabel icon={Timer}>Auto-refresh</SectionLabel>
              <Button
                variant={refreshSchedule.enabled ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  setRefreshSchedule((current) => ({
                    ...current,
                    enabled: !current.enabled,
                  }))
                }
              >
                {refreshSchedule.enabled ? "Enabled" : "Disabled"}
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Frequency</span>
                <select
                  value={refreshSchedule.frequency}
                  onChange={(event) =>
                    setRefreshSchedule((current) => ({
                      ...current,
                      frequency: event.target.value as RefreshSchedule["frequency"],
                    }))
                  }
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Weekday (0-6)</span>
                <Input
                  value={String(refreshSchedule.weekday)}
                  onChange={(event) =>
                    setRefreshSchedule((current) => ({
                      ...current,
                      weekday: Number(event.target.value) || 0,
                    }))
                  }
                  disabled={refreshSchedule.frequency !== "weekly"}
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Day (1-28)</span>
                <Input
                  value={String(refreshSchedule.dayOfMonth)}
                  onChange={(event) =>
                    setRefreshSchedule((current) => ({
                      ...current,
                      dayOfMonth: Number(event.target.value) || 1,
                    }))
                  }
                  disabled={refreshSchedule.frequency !== "monthly"}
                />
              </label>
              <label className="space-y-1.5 text-xs text-muted-foreground">
                <span className="font-medium">Hour UTC</span>
                <Input
                  value={String(refreshSchedule.hourUtc)}
                  onChange={(event) =>
                    setRefreshSchedule((current) => ({
                      ...current,
                      hourUtc: Number(event.target.value) || 0,
                    }))
                  }
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Next run:{" "}
                {refreshSchedule.nextRunAt
                  ? new Date(refreshSchedule.nextRunAt).toUTCString()
                  : "Not scheduled"}
              </span>
              <Button
                variant={refreshSchedule.autoPublish ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  setRefreshSchedule((current) => ({
                    ...current,
                    autoPublish: !current.autoPublish,
                  }))
                }
              >
                {refreshSchedule.autoPublish ? "Auto Publish On" : "Auto Publish Off"}
              </Button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium">
                <Tag className="size-3" /> Version Label
              </span>
              <Input
                value={versionLabel}
                onChange={(event) => setVersionLabel(event.target.value)}
                placeholder="hiring-season-v2"
              />
            </label>
            <label className="space-y-1.5 text-xs text-muted-foreground">
              <span className="font-medium">Version Tags (comma-separated)</span>
              <Input
                value={versionTagsInput}
                onChange={(event) => setVersionTagsInput(event.target.value)}
                placeholder="hiring,frontend,mar-2026"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button onClick={() => void onGenerate()} disabled={disableBusy} className="gap-2">
              {isGenerating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Zap className="size-3.5" />
              )}
              Generate
            </Button>
            <Button
              variant="outline"
              onClick={() => void onSave()}
              disabled={disableBusy || !blocksLength}
            >
              {isSaving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              Save
            </Button>
            <Button onClick={() => void onPublish()} disabled={!markdown || disableBusy}>
              {isPublishing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              Sync
            </Button>
            <div className="h-4 w-px bg-border/30" />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void onCopy()}
              disabled={!markdown || disableBusy}
            >
              <Copy className="size-3.5" />
              Copy
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onDownload}
              disabled={!markdown || disableBusy}
            >
              <Download className="size-3.5" />
              Download
            </Button>
            <div className="h-4 w-px bg-border/30" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onExportPack()}
              disabled={!markdown || disableBusy || isExportingPack}
            >
              {isExportingPack ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Sparkles className="size-3.5" />
              )}
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onVerifyLinks()}
              disabled={!markdown || disableBusy || isCheckingLinks}
            >
              {isCheckingLinks ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="size-3.5" />
              )}
              Links
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onGenerateSocialPack()}
              disabled={!markdown || disableBusy || isGeneratingSocial}
            >
              {isGeneratingSocial ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <BookOpen className="size-3.5" />
              )}
              Social
            </Button>
          </div>

          <AnimatePresence>
            {statusMessage ? (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-lg border border-primary/10 bg-primary/5 px-3 py-2 text-xs text-primary/80"
              >
                {statusMessage}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
