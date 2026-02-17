"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCheck,
  Copy,
  Download,
  ExternalLink,
  GripVertical,
  Keyboard,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Undo2,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getPublicBaseUrl } from "@/lib/app-url";
import {
  buildMarkdownDiff,
  buildRecommendations,
  computeNextScheduleRun,
  createDefaultBlocks,
  createSectionBlock,
  getTemplatePresets,
  regenerateBlock,
  renderMarkdown,
  scoreReadme,
  type ReadmeStyle,
} from "@/lib/readme";
import type {
  AssetLibraryItem,
  BrandKit,
  ExportPack,
  GenerationSnapshot,
  GithubFacts,
  LayoutOptions,
  OnboardingProfile,
  PersonaMode,
  PublishSnapshot,
  ReadmeBlock,
  ReadmeTheme,
  ReadmeVariant,
  RecommendationItem,
  RefreshSchedule,
  RepoSummaryMode,
  ShareSnapshot,
  SocialSyncPack,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

type BuilderProps = {
  initialStyle: ReadmeStyle;
  initialPersonaMode?: PersonaMode;
  initialTheme?: ReadmeTheme;
  initialBrandKit?: BrandKit | null;
  initialSyncTarget?: SyncTarget | null;
  initialRefreshSchedule?: RefreshSchedule | null;
  initialOnboarding?: OnboardingProfile | null;
  initialDesignTokens?: ThemeDesigner | null;
  initialLayoutOptions?: LayoutOptions | null;
  initialRepoSummaryMode?: RepoSummaryMode;
  initialVariants?: ReadmeVariant[];
  initialAssets?: AssetLibraryItem[];
  initialShares?: ShareSnapshot[];
  initialBlocks: ReadmeBlock[];
  initialMarkdown: string;
  initialFacts: GithubFacts | null;
  initialGenerations: GenerationSnapshot[];
  initialPublishLogs: PublishSnapshot[];
};

type GenerateResponse = {
  facts: GithubFacts;
  blocks: ReadmeBlock[];
  markdown: string;
  score: number;
  suggestions: string[];
  generationId: string;
  generatedAt: number;
};

type SaveResponse = {
  blocks: ReadmeBlock[];
  markdown: string;
  score: number;
  suggestions: string[];
  generationId: string;
  savedAt: number;
};

type PublishResponse = {
  repository: {
    fullName: string;
    htmlUrl: string;
    private: boolean;
    created: boolean;
  };
  commitSha?: string;
  commitUrl?: string;
  readmeUrl?: string;
  mode?: "direct" | "pull_request";
  targetPath?: string;
  pullRequestUrl?: string;
  pullRequestNumber?: number;
  publishedAt: number;
};

type RepositoryOption = {
  id: number;
  fullName: string;
  name: string;
  private: boolean;
  htmlUrl: string;
  defaultBranch: string;
};

type LinkCheckResult = {
  url: string;
  ok: boolean;
  status: number;
};

const ALL_SECTION_TYPES: Array<ReadmeBlock["type"]> = [
  "header",
  "about",
  "techStack",
  "featuredProjects",
  "stats",
  "links",
  "custom",
];

const DEFAULT_ONBOARDING: OnboardingProfile = {
  goal: "Showcase my best work and technical depth.",
  tone: "professional",
  audience: "developers",
};

const DEFAULT_TOKENS: ThemeDesigner = {
  spacing: 2,
  headingStyle: "classic",
  badgeStyle: "flat",
  dividerStyle: "none",
  cardStyle: "compact",
};

const DEFAULT_LAYOUT: LayoutOptions = {
  mode: "single",
  statsAside: false,
};

function byRecent(a: { createdAt: number }, b: { createdAt: number }) {
  return b.createdAt - a.createdAt;
}

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function getVariantStyle(value: string): ReadmeStyle {
  if (value === "minimal" || value === "detailed" || value === "default") {
    return value;
  }
  return "default";
}

export function ReadmeBuilder({
  initialStyle,
  initialPersonaMode = "developer",
  initialTheme = "engineer",
  initialBrandKit,
  initialSyncTarget,
  initialRefreshSchedule,
  initialOnboarding,
  initialDesignTokens,
  initialLayoutOptions,
  initialRepoSummaryMode = "technical",
  initialVariants = [],
  initialAssets = [],
  initialShares = [],
  initialBlocks,
  initialMarkdown,
  initialFacts,
  initialGenerations,
  initialPublishLogs,
}: BuilderProps) {
  const templatePresets = useMemo(() => getTemplatePresets(), []);
  const [selectedStyle, setSelectedStyle] = useState<ReadmeStyle>(initialStyle);
  const [personaMode, setPersonaMode] = useState<PersonaMode>(initialPersonaMode);
  const [theme, setTheme] = useState<ReadmeTheme>(initialTheme);
  const [brandKit, setBrandKit] = useState<BrandKit>(
    initialBrandKit ?? { accentColor: "#16a34a", fontFamily: "JetBrains Mono" },
  );
  const [syncTarget, setSyncTarget] = useState<SyncTarget>(
    initialSyncTarget ?? {
      repository: initialFacts ? `${initialFacts.username}/${initialFacts.username}` : "",
      path: "README.md",
      mode: "direct",
    },
  );
  const [refreshSchedule, setRefreshSchedule] = useState<RefreshSchedule>(
    initialRefreshSchedule ?? {
      enabled: false,
      frequency: "weekly",
      weekday: 1,
      dayOfMonth: 1,
      hourUtc: 9,
      autoPublish: false,
    },
  );
  const [onboarding, setOnboarding] = useState<OnboardingProfile>(
    initialOnboarding ?? DEFAULT_ONBOARDING,
  );
  const [designTokens, setDesignTokens] = useState<ThemeDesigner>(
    initialDesignTokens ?? DEFAULT_TOKENS,
  );
  const [layoutOptions, setLayoutOptions] = useState<LayoutOptions>(
    initialLayoutOptions ?? DEFAULT_LAYOUT,
  );
  const [repoSummaryMode, setRepoSummaryMode] = useState<RepoSummaryMode>(initialRepoSummaryMode);

  const [facts, setFacts] = useState<GithubFacts | null>(initialFacts);
  const [blocks, setBlocks] = useState<ReadmeBlock[]>(initialBlocks);
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [generations, setGenerations] = useState<GenerationSnapshot[]>(initialGenerations);
  const [publishLogs, setPublishLogs] = useState<PublishSnapshot[]>(initialPublishLogs);
  const [variants, setVariants] = useState<ReadmeVariant[]>(initialVariants);
  const [assets, setAssets] = useState<AssetLibraryItem[]>(initialAssets);
  const [shares, setShares] = useState<ShareSnapshot[]>(initialShares);

  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isExportingPack, setIsExportingPack] = useState(false);
  const [isCheckingLinks, setIsCheckingLinks] = useState(false);
  const [isCreatingShare, setIsCreatingShare] = useState(false);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [newSectionType, setNewSectionType] = useState<ReadmeBlock["type"]>("custom");
  const [previewSurface, setPreviewSurface] = useState<"light" | "dark">("light");
  const [previewWidth, setPreviewWidth] = useState<"desktop" | "mobile">("desktop");
  const [selectedProjectName, setSelectedProjectName] = useState("");
  const [projectSnippet, setProjectSnippet] = useState("");
  const [exportPack, setExportPack] = useState<ExportPack | null>(null);
  const [socialPack, setSocialPack] = useState<SocialSyncPack | null>(null);
  const [repoOptions, setRepoOptions] = useState<RepositoryOption[]>([]);
  const [linkCheck, setLinkCheck] = useState<{
    total: number;
    brokenCount: number;
    statuses: LinkCheckResult[];
  } | null>(null);

  const [onboardingOpen, setOnboardingOpen] = useState(!initialOnboarding?.completedAt);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templatePresets[0]?.id ?? "");
  const [variantName, setVariantName] = useState("My Variant");
  const [versionLabel, setVersionLabel] = useState("");
  const [versionTagsInput, setVersionTagsInput] = useState("");
  const [assetTitle, setAssetTitle] = useState("");
  const [assetContent, setAssetContent] = useState("");
  const [shareTitle, setShareTitle] = useState("README Draft");
  const [powerUserMode, setPowerUserMode] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [jsonStateEditor, setJsonStateEditor] = useState("");
  const [baselineMarkdown, setBaselineMarkdown] = useState(initialGenerations[0]?.generatedMd ?? "");
  const actionRef = useRef({
    generate: () => Promise.resolve(),
    save: () => Promise.resolve(),
    publish: () => Promise.resolve(),
  });

  const quality = useMemo(
    () => scoreReadme(markdown, blocks, personaMode),
    [markdown, blocks, personaMode],
  );
  const recommendations = useMemo<RecommendationItem[]>(
    () => buildRecommendations(markdown, quality, facts, assets),
    [assets, facts, markdown, quality],
  );
  const diffPreview = useMemo(
    () => buildMarkdownDiff(baselineMarkdown, markdown),
    [baselineMarkdown, markdown],
  );
  const qualityLabel =
    quality.score >= 85 ? "Excellent" : quality.score >= 65 ? "Good" : "Needs improvement";

  const disableBusy = isGenerating || isSaving || isPublishing;
  const missingSectionTypes = ALL_SECTION_TYPES.filter(
    (type) => !blocks.some((block) => block.type === type),
  );

  useEffect(() => {
    if (!blocks.length) {
      return;
    }
    setMarkdown(
      renderMarkdown(blocks, {
        designTokens,
        layoutOptions,
      }),
    );
  }, [blocks, designTokens, layoutOptions]);

  useEffect(() => {
    async function loadRepos() {
      try {
        const response = await fetch("/api/repos");
        if (!response.ok) {
          return;
        }
        const payload = (await response.json()) as { repositories: RepositoryOption[] };
        setRepoOptions(payload.repositories ?? []);
      } catch {
        // Keep builder usable if repo fetch fails.
      }
    }

    void loadRepos();
  }, []);

  useEffect(() => {
    setRefreshSchedule((current) => {
      if (!current.enabled) {
        return current;
      }
      const next = computeNextScheduleRun(current);
      if (!next || current.nextRunAt === next) {
        return current;
      }
      return { ...current, nextRunAt: next };
    });
  }, [
    refreshSchedule.enabled,
    refreshSchedule.frequency,
    refreshSchedule.weekday,
    refreshSchedule.dayOfMonth,
    refreshSchedule.hourUtc,
  ]);

  const generateProjectSnippet = useCallback(
    (repoName: string) => {
      if (!facts || !repoName) {
        setProjectSnippet("");
        return;
      }

      const repo = facts.pinnedRepos.find((item) => item.name === repoName);
      if (!repo) {
        setProjectSnippet("");
        return;
      }

      const baseUrl = getPublicBaseUrl();
      const params = new URLSearchParams({
        name: repo.name,
        description: repo.description,
        language: repo.languages[0] ?? "TypeScript",
        stars: String(repo.stars),
        forks: String(repo.forks),
        accent: brandKit.accentColor,
      });
      const cardUrl = `${baseUrl}/api/project-card?${params.toString()}`;
      const card = `[![${repo.name} card](${cardUrl})](${repo.url})`;
      setProjectSnippet(card);
    },
    [brandKit.accentColor, facts],
  );

  useEffect(() => {
    if (!facts?.pinnedRepos.length) {
      setSelectedProjectName("");
      setProjectSnippet("");
      return;
    }
    const first = facts.pinnedRepos[0]?.name ?? "";
    setSelectedProjectName(first);
    generateProjectSnippet(first);
  }, [facts, generateProjectSnippet]);

  const persistPayload = useMemo(
    () => ({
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
    }),
    [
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
    ],
  );

  async function handleGenerate() {
    setIsGenerating(true);
    setStatusMessage("Generating README from your GitHub profile...");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(persistPayload),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "README generation failed");
      }

      const payload = (await response.json()) as GenerateResponse;
      setFacts(payload.facts);
      setBlocks(payload.blocks);
      setMarkdown(payload.markdown);
      setBaselineMarkdown(payload.markdown);
      setGenerations((prev) =>
        [
          {
            _id: payload.generationId,
            generatedMd: payload.markdown,
            score: payload.score,
            label: "Generated",
            tags: [theme, personaMode],
            createdAt: payload.generatedAt,
          },
          ...prev,
        ]
          .sort(byRecent)
          .slice(0, 30),
      );
      if (!syncTarget.repository && payload.facts.username) {
        setSyncTarget((current) => ({
          ...current,
          repository: `${payload.facts.username}/${payload.facts.username}`,
        }));
      }
      setStatusMessage("README generated successfully.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "README generation failed");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setStatusMessage("Saving block changes...");
    try {
      const versionTags = versionTagsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const response = await fetch("/api/blocks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...persistPayload,
          blocks,
          facts,
          versionLabel: versionLabel.trim() || undefined,
          versionTags: versionTags.length ? versionTags : undefined,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to save blocks");
      }

      const payload = (await response.json()) as SaveResponse;
      setBlocks(payload.blocks);
      setMarkdown(payload.markdown);
      setBaselineMarkdown(payload.markdown);
      setGenerations((prev) =>
        [
          {
            _id: payload.generationId,
            generatedMd: payload.markdown,
            score: payload.score,
            label: versionLabel.trim() || "Saved",
            tags: versionTags,
            createdAt: payload.savedAt,
          },
          ...prev,
        ]
          .sort(byRecent)
          .slice(0, 30),
      );
      setStatusMessage("Changes saved.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    setIsPublishing(true);
    setStatusMessage("Syncing README to GitHub...");
    try {
      const response = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          markdown,
          target: syncTarget,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to publish README");
      }

      const payload = (await response.json()) as PublishResponse;
      setPublishLogs((prev) =>
        [
          {
            _id: `${payload.commitSha ?? "publish"}-${payload.publishedAt}`,
            status: "success",
            commitSha: payload.commitSha,
            commitUrl: payload.commitUrl,
            repository: payload.repository.fullName,
            targetPath: payload.targetPath ?? syncTarget.path,
            mode: payload.mode ?? syncTarget.mode,
            createdAt: payload.publishedAt,
          },
          ...prev,
        ]
          .sort(byRecent)
          .slice(0, 20),
      );

      if (payload.mode === "pull_request" && payload.pullRequestUrl) {
        setStatusMessage(`Pull request created: #${payload.pullRequestNumber ?? ""}`);
      } else {
        setStatusMessage("README synced successfully.");
      }
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Failed to publish");
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setStatusMessage("Markdown copied to clipboard.");
  }

  function handleDownload() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "README.md";
    anchor.click();
    URL.revokeObjectURL(url);
    setStatusMessage("README.md downloaded.");
  }

  async function handleExportPack() {
    setIsExportingPack(true);
    setStatusMessage("Building export pack...");
    try {
      const response = await fetch("/api/export-pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown, personaMode, facts }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to build export pack");
      }
      const payload = (await response.json()) as { pack: ExportPack };
      setExportPack(payload.pack);
      setStatusMessage("Export pack generated.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Export pack generation failed");
    } finally {
      setIsExportingPack(false);
    }
  }

  async function handleVerifyLinks() {
    setIsCheckingLinks(true);
    setStatusMessage("Validating markdown links...");
    try {
      const response = await fetch("/api/quality/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Link validation failed");
      }
      const payload = (await response.json()) as {
        total: number;
        brokenCount: number;
        statuses: LinkCheckResult[];
      };
      setLinkCheck(payload);
      setStatusMessage(
        payload.brokenCount
          ? `${payload.brokenCount} broken link(s) found.`
          : "All markdown links are reachable.",
      );
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Link validation failed");
    } finally {
      setIsCheckingLinks(false);
    }
  }

  async function handleGenerateSocialPack() {
    setIsGeneratingSocial(true);
    setStatusMessage("Generating social sync pack...");
    try {
      const response = await fetch("/api/social-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facts, personaMode }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to generate social sync pack");
      }
      const payload = (await response.json()) as { pack: SocialSyncPack };
      setSocialPack(payload.pack);
      setStatusMessage("Social sync pack generated.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Failed to generate social sync pack");
    } finally {
      setIsGeneratingSocial(false);
    }
  }

  async function handleCreateShare() {
    setIsCreatingShare(true);
    setStatusMessage("Creating public share link...");
    try {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: shareTitle.trim() || "README Draft",
          markdown,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to create share link");
      }
      const payload = (await response.json()) as { token: string; shareUrl: string; createdAt: number };
      setShares((prev) => [
        {
          token: payload.token,
          title: shareTitle.trim() || "README Draft",
          markdown,
          createdAt: payload.createdAt,
        },
        ...prev,
      ]);
      const full = `${getPublicBaseUrl()}${payload.shareUrl}`;
      await navigator.clipboard.writeText(full);
      setStatusMessage("Share link created and copied.");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Failed to create share link");
    } finally {
      setIsCreatingShare(false);
    }
  }

  function updateBlock(blockId: string, updater: (current: ReadmeBlock) => ReadmeBlock) {
    setBlocks((current) => current.map((block) => (block.id === blockId ? updater(block) : block)));
  }

  function moveBlock(blockId: string, direction: "up" | "down") {
    setBlocks((current) => {
      const index = current.findIndex((block) => block.id === blockId);
      if (index < 0) {
        return current;
      }
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  function reorderBlocks(fromId: string, toId: string) {
    if (fromId === toId) {
      return;
    }
    setBlocks((current) => {
      const fromIndex = current.findIndex((block) => block.id === fromId);
      const toIndex = current.findIndex((block) => block.id === toId);
      if (fromIndex < 0 || toIndex < 0) {
        return current;
      }
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  function addSection() {
    if (!facts) {
      setStatusMessage("Generate once first so new section can use profile facts.");
      return;
    }
    const section = createSectionBlock(newSectionType, facts, {
      personaMode,
      theme,
      brandKit,
      designTokens,
      layoutOptions,
      repoSummaryMode,
      onboarding,
    });
    setBlocks((current) => [...current, section]);
    setStatusMessage(`${section.title} section added.`);
  }

  function applyOnboarding() {
    const now = Date.now();
    if (onboarding.audience === "recruiters") {
      setPersonaMode("recruiter");
      setTheme("engineer");
    } else if (onboarding.audience === "founders") {
      setPersonaMode("developer");
      setTheme("founder");
    } else {
      setPersonaMode("developer");
    }
    setOnboarding((current) => ({ ...current, completedAt: now }));
    setOnboardingOpen(false);
    setStatusMessage("Onboarding preferences applied.");
  }

  function applyTemplate() {
    const selected = templatePresets.find((template) => template.id === selectedTemplateId);
    if (!selected) {
      return;
    }

    setSelectedStyle(selected.selectedStyle);
    setPersonaMode(selected.personaMode);
    setTheme(selected.theme);
    setRepoSummaryMode(selected.repoSummaryMode);
    setDesignTokens(selected.designTokens);
    setOnboarding({
      ...selected.onboarding,
      completedAt: Date.now(),
    });
    if (facts) {
      const generated = createDefaultBlocks(facts, selected.selectedStyle, {
        personaMode: selected.personaMode,
        theme: selected.theme,
        brandKit,
        designTokens: selected.designTokens,
        layoutOptions,
        repoSummaryMode: selected.repoSummaryMode,
        onboarding: selected.onboarding,
      });
      setBlocks(generated);
      setStatusMessage(`Template "${selected.name}" applied.`);
      return;
    }
    setStatusMessage(`Template "${selected.name}" settings applied.`);
  }

  function saveCurrentVariant() {
    const name = variantName.trim();
    if (!name) {
      setStatusMessage("Variant name is required.");
      return;
    }
    const variant: ReadmeVariant = {
      id: makeId("variant"),
      name,
      selectedStyle,
      personaMode,
      theme,
      blocks,
      markdown,
      updatedAt: Date.now(),
    };
    setVariants((current) => [variant, ...current].slice(0, 20));
    setStatusMessage(`Variant "${name}" saved.`);
  }

  function loadVariant(variant: ReadmeVariant) {
    setSelectedStyle(getVariantStyle(variant.selectedStyle));
    setPersonaMode(variant.personaMode);
    setTheme(variant.theme);
    setBlocks(variant.blocks);
    setMarkdown(variant.markdown);
    setStatusMessage(`Variant "${variant.name}" loaded.`);
  }

  function addAssetToLibrary() {
    const title = assetTitle.trim();
    const content = assetContent.trim();
    if (!title || !content) {
      setStatusMessage("Asset title and content are required.");
      return;
    }
    const asset: AssetLibraryItem = {
      id: makeId("asset"),
      title,
      content,
      createdAt: Date.now(),
    };
    setAssets((current) => [asset, ...current].slice(0, 40));
    setAssetTitle("");
    setAssetContent("");
    setStatusMessage("Snippet added to asset library.");
  }

  function insertAsset(asset: AssetLibraryItem) {
    setBlocks((current) => {
      const customIndex = current.findIndex((block) => block.type === "custom");
      if (customIndex >= 0) {
        const next = [...current];
        const target = next[customIndex];
        next[customIndex] = {
          ...target,
          enabled: true,
          content: `${target.content}\n\n${asset.content}`.trim(),
        };
        return next;
      }

      return [
        ...current,
        {
          id: makeId("custom"),
          type: "custom",
          title: "Custom",
          enabled: true,
          variant: "default",
          locked: false,
          content: `## Snippet\n\n${asset.content}`,
        },
      ];
    });
    setStatusMessage(`Inserted asset "${asset.title}".`);
  }

  function rollbackGeneration(generation: GenerationSnapshot) {
    setMarkdown(generation.generatedMd);
    setBlocks([
      {
        id: makeId("rollback"),
        type: "custom",
        title: "Rollback Snapshot",
        enabled: true,
        variant: "default",
        locked: false,
        content: generation.generatedMd,
      },
    ]);
    setStatusMessage("Rollback snapshot loaded into editor.");
  }

  async function copyText(value: string) {
    await navigator.clipboard.writeText(value);
    setStatusMessage("Copied to clipboard.");
  }

  function exportStateJson() {
    const state = {
      selectedStyle,
      personaMode,
      theme,
      brandKit,
      onboarding,
      designTokens,
      layoutOptions,
      repoSummaryMode,
      syncTarget,
      refreshSchedule,
      blocks,
      markdown,
      variants,
      assets,
    };
    const text = JSON.stringify(state, null, 2);
    setJsonStateEditor(text);
  }

  function importStateJson() {
    try {
      const parsed = JSON.parse(jsonStateEditor) as Partial<{
        selectedStyle: ReadmeStyle;
        personaMode: PersonaMode;
        theme: ReadmeTheme;
        brandKit: BrandKit;
        onboarding: OnboardingProfile;
        designTokens: ThemeDesigner;
        layoutOptions: LayoutOptions;
        repoSummaryMode: RepoSummaryMode;
        syncTarget: SyncTarget;
        refreshSchedule: RefreshSchedule;
        blocks: ReadmeBlock[];
        markdown: string;
        variants: ReadmeVariant[];
        assets: AssetLibraryItem[];
      }>;

      if (parsed.selectedStyle) {
        setSelectedStyle(parsed.selectedStyle);
      }
      if (parsed.personaMode) {
        setPersonaMode(parsed.personaMode);
      }
      if (parsed.theme) {
        setTheme(parsed.theme);
      }
      if (parsed.brandKit) {
        setBrandKit(parsed.brandKit);
      }
      if (parsed.onboarding) {
        setOnboarding(parsed.onboarding);
      }
      if (parsed.designTokens) {
        setDesignTokens(parsed.designTokens);
      }
      if (parsed.layoutOptions) {
        setLayoutOptions(parsed.layoutOptions);
      }
      if (parsed.repoSummaryMode) {
        setRepoSummaryMode(parsed.repoSummaryMode);
      }
      if (parsed.syncTarget) {
        setSyncTarget(parsed.syncTarget);
      }
      if (parsed.refreshSchedule) {
        setRefreshSchedule(parsed.refreshSchedule);
      }
      if (parsed.blocks) {
        setBlocks(parsed.blocks);
      }
      if (typeof parsed.markdown === "string") {
        setMarkdown(parsed.markdown);
      }
      if (parsed.variants) {
        setVariants(parsed.variants);
      }
      if (parsed.assets) {
        setAssets(parsed.assets);
      }
      setStatusMessage("State imported.");
    } catch {
      setStatusMessage("Invalid JSON payload.");
    }
  }

  actionRef.current = {
    generate: handleGenerate,
    save: handleSave,
    publish: handlePublish,
  };

  useEffect(() => {
    if (!powerUserMode) {
      return;
    }

    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey)) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        void actionRef.current.save();
      } else if (key === "g") {
        event.preventDefault();
        void actionRef.current.generate();
      } else if (key === "p") {
        event.preventDefault();
        void actionRef.current.publish();
      } else if (key === "k") {
        event.preventDefault();
        setCommandPaletteOpen((current) => !current);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [powerUserMode]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Wizard</CardTitle>
          <CardDescription>Set goals and audience in under 2 minutes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {onboardingOpen ? "Setup in progress" : "Setup complete"}
            </span>
            <Button size="sm" variant="outline" onClick={() => setOnboardingOpen((v) => !v)}>
              {onboardingOpen ? "Collapse" : "Edit"}
            </Button>
          </div>
          {onboardingOpen ? (
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1 text-xs text-muted-foreground">
                Goal
                <Input
                  value={onboarding.goal}
                  onChange={(event) =>
                    setOnboarding((current) => ({ ...current, goal: event.target.value }))
                  }
                />
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Tone
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={onboarding.tone}
                  onChange={(event) =>
                    setOnboarding((current) => ({
                      ...current,
                      tone: event.target.value as OnboardingProfile["tone"],
                    }))
                  }
                >
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="bold">Bold</option>
                </select>
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Audience
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={onboarding.audience}
                  onChange={(event) =>
                    setOnboarding((current) => ({
                      ...current,
                      audience: event.target.value as OnboardingProfile["audience"],
                    }))
                  }
                >
                  <option value="developers">Developers</option>
                  <option value="recruiters">Recruiters</option>
                  <option value="founders">Founders</option>
                </select>
              </label>
              <div className="md:col-span-3">
                <Button size="sm" onClick={applyOnboarding} disabled={disableBusy}>
                  <CheckCheck />
                  Apply Onboarding
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Template Marketplace</CardTitle>
          <CardDescription>Apply premium starter packs by profile intent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="space-y-1 text-xs text-muted-foreground md:col-span-2">
              Template
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={selectedTemplateId}
                onChange={(event) => setSelectedTemplateId(event.target.value)}
              >
                {templatePresets.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <Button variant="outline" className="w-full" onClick={applyTemplate} disabled={disableBusy}>
                <WandSparkles />
                Apply Template
              </Button>
            </div>
          </div>
          {templatePresets
            .filter((template) => template.id === selectedTemplateId)
            .map((template) => (
              <p key={template.id} className="text-xs text-muted-foreground">
                {template.description}
              </p>
            ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Builder Controls</CardTitle>
          <CardDescription>Generate, personalize, and sync production README variants.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="space-y-1 text-xs text-muted-foreground">
              Style
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={selectedStyle}
                onChange={(event) => setSelectedStyle(event.target.value as ReadmeStyle)}
                disabled={disableBusy}
              >
                <option value="default">Default</option>
                <option value="minimal">Minimal</option>
                <option value="detailed">Detailed</option>
              </select>
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Persona
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={personaMode}
                onChange={(event) => setPersonaMode(event.target.value as PersonaMode)}
                disabled={disableBusy}
              >
                <option value="developer">Developer</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Theme
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={theme}
                onChange={(event) => setTheme(event.target.value as ReadmeTheme)}
                disabled={disableBusy}
              >
                <option value="engineer">Engineer</option>
                <option value="aiBuilder">AI Builder</option>
                <option value="frontend">Frontend</option>
                <option value="devrel">DevRel</option>
                <option value="founder">Founder</option>
              </select>
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Repo Summary Mode
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={repoSummaryMode}
                onChange={(event) => setRepoSummaryMode(event.target.value as RepoSummaryMode)}
                disabled={disableBusy}
              >
                <option value="technical">Technical</option>
                <option value="business">Business Impact</option>
                <option value="simple">Simple</option>
                <option value="recruiter">Recruiter Ready</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <label className="space-y-1 text-xs text-muted-foreground">
              Brand Accent
              <Input
                value={brandKit.accentColor}
                onChange={(event) =>
                  setBrandKit((current) => ({ ...current, accentColor: event.target.value }))
                }
              />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Brand Font
              <Input
                value={brandKit.fontFamily}
                onChange={(event) =>
                  setBrandKit((current) => ({ ...current, fontFamily: event.target.value }))
                }
              />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Logo URL
              <Input
                value={brandKit.logoUrl ?? ""}
                onChange={(event) =>
                  setBrandKit((current) => ({ ...current, logoUrl: event.target.value || undefined }))
                }
              />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Tagline
              <Input
                value={brandKit.tagline ?? ""}
                onChange={(event) =>
                  setBrandKit((current) => ({ ...current, tagline: event.target.value || undefined }))
                }
              />
            </label>
          </div>

          <div className="space-y-2 rounded-md border p-3">
            <p className="text-xs font-medium text-foreground">Theme Designer</p>
            <div className="grid gap-3 md:grid-cols-5">
              <label className="space-y-1 text-xs text-muted-foreground">
                Spacing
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
              <label className="space-y-1 text-xs text-muted-foreground">
                Heading Style
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={designTokens.headingStyle}
                  onChange={(event) =>
                    setDesignTokens((current) => ({
                      ...current,
                      headingStyle: event.target.value as ThemeDesigner["headingStyle"],
                    }))
                  }
                >
                  <option value="classic">Classic</option>
                  <option value="emoji">Emoji</option>
                  <option value="minimal">Minimal</option>
                </select>
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Badge Style
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={designTokens.badgeStyle}
                  onChange={(event) =>
                    setDesignTokens((current) => ({
                      ...current,
                      badgeStyle: event.target.value as ThemeDesigner["badgeStyle"],
                    }))
                  }
                >
                  <option value="flat">Flat</option>
                  <option value="forTheBadge">For The Badge</option>
                </select>
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Divider
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={designTokens.dividerStyle}
                  onChange={(event) =>
                    setDesignTokens((current) => ({
                      ...current,
                      dividerStyle: event.target.value as ThemeDesigner["dividerStyle"],
                    }))
                  }
                >
                  <option value="none">None</option>
                  <option value="line">Line</option>
                  <option value="spark">Spark</option>
                </select>
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Card Style
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                  value={designTokens.cardStyle}
                  onChange={(event) =>
                    setDesignTokens((current) => ({
                      ...current,
                      cardStyle: event.target.value as ThemeDesigner["cardStyle"],
                    }))
                  }
                >
                  <option value="compact">Compact</option>
                  <option value="rich">Rich</option>
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-2 rounded-md border p-3">
            <p className="text-xs font-medium text-foreground">Visual Layout Builder</p>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1 text-xs text-muted-foreground">
                Layout Mode
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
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
                    setLayoutOptions((current) => ({ ...current, statsAside: !current.statsAside }))
                  }
                >
                  {layoutOptions.statsAside ? "Stats Aside On" : "Stats Aside Off"}
                </Button>
              </div>
              <p className="flex items-end text-xs text-muted-foreground">
                Layout updates reflect instantly in preview and generated markdown.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-md border p-3">
            <p className="text-xs font-medium text-foreground">One-click Sync</p>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1 text-xs text-muted-foreground">
                Repository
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
              <label className="space-y-1 text-xs text-muted-foreground">
                Target Path
                <Input
                  value={syncTarget.path}
                  onChange={(event) =>
                    setSyncTarget((current) => ({ ...current, path: event.target.value }))
                  }
                />
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                Sync Mode
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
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

          <div className="space-y-2 rounded-md border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground">Scheduled Auto-refresh</p>
              <Button
                variant={refreshSchedule.enabled ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  setRefreshSchedule((current) => ({ ...current, enabled: !current.enabled }))
                }
              >
                {refreshSchedule.enabled ? "Enabled" : "Disabled"}
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <label className="space-y-1 text-xs text-muted-foreground">
                Frequency
                <select
                  className="h-9 w-full rounded-md border bg-background px-2 text-sm"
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
              <label className="space-y-1 text-xs text-muted-foreground">
                Weekday (0-6)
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
              <label className="space-y-1 text-xs text-muted-foreground">
                Day (1-28)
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
              <label className="space-y-1 text-xs text-muted-foreground">
                Hour UTC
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
            <label className="space-y-1 text-xs text-muted-foreground">
              Version Label
              <Input
                value={versionLabel}
                onChange={(event) => setVersionLabel(event.target.value)}
                placeholder="hiring-season-v2"
              />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              Version Tags (comma-separated)
              <Input
                value={versionTagsInput}
                onChange={(event) => setVersionTagsInput(event.target.value)}
                placeholder="hiring,frontend,mar-2026"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={handleGenerate} disabled={disableBusy}>
              {isGenerating ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              Generate
            </Button>
            <Button variant="outline" onClick={handleSave} disabled={disableBusy || !blocks.length}>
              {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
              Save Changes
            </Button>
            <Button onClick={handlePublish} disabled={!markdown || disableBusy}>
              {isPublishing ? <Loader2 className="animate-spin" /> : <Send />}
              Sync
            </Button>
            <Button variant="secondary" onClick={handleCopy} disabled={!markdown || disableBusy}>
              <Copy />
              Copy
            </Button>
            <Button variant="secondary" onClick={handleDownload} disabled={!markdown || disableBusy}>
              <Download />
              Download
            </Button>
            <Button
              variant="outline"
              onClick={handleExportPack}
              disabled={!markdown || disableBusy || isExportingPack}
            >
              {isExportingPack ? <Loader2 className="animate-spin" /> : <Sparkles />}
              Export Pack
            </Button>
            <Button
              variant="outline"
              onClick={handleVerifyLinks}
              disabled={!markdown || disableBusy || isCheckingLinks}
            >
              {isCheckingLinks ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
              Verify Links
            </Button>
            <Button
              variant="outline"
              onClick={handleGenerateSocialPack}
              disabled={!markdown || disableBusy || isGeneratingSocial}
            >
              {isGeneratingSocial ? <Loader2 className="animate-spin" /> : <BookOpen />}
              Social Sync
            </Button>
          </div>
          {statusMessage ? <p className="text-xs text-muted-foreground">{statusMessage}</p> : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Sections</CardTitle>
            <CardDescription>Edit each section independently and reorder by drag-and-drop.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 rounded-md border p-2">
              <select
                className="h-8 rounded-md border bg-background px-2 text-xs"
                value={newSectionType}
                onChange={(event) => setNewSectionType(event.target.value as ReadmeBlock["type"])}
              >
                {(missingSectionTypes.length ? missingSectionTypes : ALL_SECTION_TYPES).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <Button variant="outline" size="sm" onClick={addSection}>
                <Plus />
                Add Section
              </Button>
            </div>

            {!blocks.length && !isGenerating ? (
              <div className="rounded-md border border-dashed p-4 text-xs text-muted-foreground">
                No sections yet. Click Generate.
              </div>
            ) : null}

            {blocks.map((block, index) => (
              <div
                key={block.id}
                draggable
                onDragStart={() => setDraggingId(block.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggingId) {
                    reorderBlocks(draggingId, block.id);
                    setDraggingId(null);
                  }
                }}
                className="space-y-2 rounded-md border p-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <GripVertical className="size-4 text-muted-foreground" />
                  <Input
                    value={block.title}
                    onChange={(event) =>
                      updateBlock(block.id, (current) => ({ ...current, title: event.target.value }))
                    }
                    className="h-8 min-w-[160px] flex-1"
                  />
                  <Button
                    variant={block.enabled ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      updateBlock(block.id, (current) => ({ ...current, enabled: !current.enabled }))
                    }
                  >
                    {block.enabled ? "On" : "Off"}
                  </Button>
                  <Button
                    variant={block.locked ? "secondary" : "outline"}
                    size="sm"
                    onClick={() =>
                      updateBlock(block.id, (current) => ({ ...current, locked: !current.locked }))
                    }
                  >
                    {block.locked ? "Locked" : "Unlocked"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!facts || block.locked}
                    onClick={() => {
                      if (!facts) {
                        return;
                      }
                      updateBlock(block.id, (current) =>
                        regenerateBlock(current, facts, {
                          personaMode,
                          theme,
                          brandKit,
                          onboarding,
                          designTokens,
                          layoutOptions,
                          repoSummaryMode,
                        }),
                      );
                    }}
                  >
                    <RefreshCw />
                    Rewrite
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => moveBlock(block.id, "up")}
                    disabled={index === 0}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => moveBlock(block.id, "down")}
                    disabled={index === blocks.length - 1}
                  >
                    <ArrowDown />
                  </Button>
                </div>

                <Textarea
                  value={block.content}
                  disabled={block.locked}
                  className="min-h-28 font-mono text-[11px]"
                  onChange={(event) =>
                    updateBlock(block.id, (current) => ({ ...current, content: event.target.value }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Preview + Diff</CardTitle>
              <CardDescription>Preview in light/dark and compare changes before publish.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={previewSurface === "light" ? "default" : "outline"}
                  onClick={() => setPreviewSurface("light")}
                >
                  GitHub Light
                </Button>
                <Button
                  size="sm"
                  variant={previewSurface === "dark" ? "default" : "outline"}
                  onClick={() => setPreviewSurface("dark")}
                >
                  GitHub Dark
                </Button>
                <Button
                  size="sm"
                  variant={previewWidth === "desktop" ? "default" : "outline"}
                  onClick={() => setPreviewWidth("desktop")}
                >
                  Desktop
                </Button>
                <Button
                  size="sm"
                  variant={previewWidth === "mobile" ? "default" : "outline"}
                  onClick={() => setPreviewWidth("mobile")}
                >
                  Mobile
                </Button>
              </div>
              <div
                className={`rounded-md border p-3 ${previewSurface === "dark" ? "dark bg-zinc-900" : "bg-white"}`}
              >
                <div
                  className={`markdown-preview ${previewSurface === "dark" ? "text-zinc-100" : ""} ${
                    previewWidth === "mobile" ? "mx-auto max-w-sm" : "max-w-none"
                  } rounded-md border bg-card p-4`}
                >
                  {markdown ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
                  ) : (
                    <p className="text-xs text-muted-foreground">Generate README to preview.</p>
                  )}
                </div>
              </div>
              <label className="space-y-1 text-xs text-muted-foreground">
                Diff Preview (last saved vs current)
                <Textarea value={diffPreview} readOnly className="min-h-40 font-mono text-[11px]" />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality + Recommendations</CardTitle>
              <CardDescription>
                {qualityLabel} ({quality.score}/100)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-2 overflow-hidden rounded bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${quality.score}%` }} />
              </div>
              <div className="space-y-2">
                {quality.categories.map((category) => (
                  <div key={category.key} className="rounded-md border p-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{category.label}</span>
                      <span>
                        {category.score}/{category.maxScore}
                      </span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{category.summary}</p>
                    {category.fixes.length ? (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                        {category.fixes.map((fix) => (
                          <li key={fix}>{fix}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
              <div className="rounded-md border p-2">
                <p className="mb-1 text-xs font-medium">Smart Recommendations</p>
                {recommendations.length ? (
                  <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                    {recommendations.map((item) => (
                      <li key={item.id}>
                        {item.title}: {item.detail}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">No urgent recommendations.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Variants + Rollback</CardTitle>
              <CardDescription>Keep multiple README versions and restore any snapshot quickly.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid gap-2 md:grid-cols-[1fr_auto]">
                <Input value={variantName} onChange={(event) => setVariantName(event.target.value)} />
                <Button size="sm" onClick={saveCurrentVariant}>
                  <Layers />
                  Save Variant
                </Button>
              </div>
              {variants.length ? (
                <div className="space-y-1">
                  {variants.map((variant) => (
                    <div key={variant.id} className="flex items-center justify-between rounded border px-2 py-1 text-xs">
                      <span>{variant.name}</span>
                      <Button size="sm" variant="outline" onClick={() => loadVariant(variant)}>
                        Load
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No saved variants yet.</p>
              )}

              <div className="space-y-1 pt-2">
                <p className="text-xs font-medium">Version History</p>
                {generations.length ? (
                  generations.slice(0, 8).map((generation) => (
                    <div key={generation._id} className="rounded border px-2 py-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span>
                          {new Date(generation.createdAt).toLocaleString()} · {generation.score ?? "-"}/100
                        </span>
                        <Button size="sm" variant="outline" onClick={() => rollbackGeneration(generation)}>
                          <Undo2 />
                          Rollback
                        </Button>
                      </div>
                      {generation.label ? <p className="text-muted-foreground">{generation.label}</p> : null}
                      {generation.tags?.length ? (
                        <p className="text-muted-foreground">Tags: {generation.tags.join(", ")}</p>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">No generations saved yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Asset Library</CardTitle>
              <CardDescription>Store reusable snippets and insert into your README.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Input
                value={assetTitle}
                onChange={(event) => setAssetTitle(event.target.value)}
                placeholder="Snippet title"
              />
              <Textarea
                value={assetContent}
                onChange={(event) => setAssetContent(event.target.value)}
                placeholder="Snippet markdown"
                className="min-h-20"
              />
              <Button size="sm" variant="outline" onClick={addAssetToLibrary}>
                <Plus />
                Add Asset
              </Button>
              {assets.length ? (
                <div className="space-y-1">
                  {assets.slice(0, 10).map((asset) => (
                    <div key={asset.id} className="rounded border px-2 py-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span>{asset.title}</span>
                        <Button size="sm" variant="outline" onClick={() => insertAsset(asset)}>
                          Insert
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No assets yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Project Card Generator</CardTitle>
              <CardDescription>Generate premium featured project card markdown snippets.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={selectedProjectName}
                onChange={(event) => {
                  setSelectedProjectName(event.target.value);
                  generateProjectSnippet(event.target.value);
                }}
                disabled={!facts?.pinnedRepos.length}
              >
                {facts?.pinnedRepos.length ? (
                  facts.pinnedRepos.map((repo) => (
                    <option key={repo.name} value={repo.name}>
                      {repo.name}
                    </option>
                  ))
                ) : (
                  <option value="">No pinned repositories</option>
                )}
              </select>
              <Button
                variant="outline"
                size="sm"
                disabled={!facts?.pinnedRepos.length}
                onClick={() => generateProjectSnippet(selectedProjectName)}
              >
                Generate Snippet
              </Button>
              <Textarea value={projectSnippet} readOnly className="min-h-20 font-mono text-[11px]" />
              <Button size="sm" variant="secondary" disabled={!projectSnippet} onClick={() => copyText(projectSnippet)}>
                <Copy />
                Copy Snippet
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Public Share + Social Sync</CardTitle>
              <CardDescription>Share drafts and sync profile copy to social channels.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid gap-2 md:grid-cols-[1fr_auto]">
                <Input value={shareTitle} onChange={(event) => setShareTitle(event.target.value)} />
                <Button size="sm" onClick={handleCreateShare} disabled={isCreatingShare || !markdown}>
                  {isCreatingShare ? <Loader2 className="animate-spin" /> : <Share2 />}
                  Share Link
                </Button>
              </div>
              {shares.length ? (
                <div className="space-y-1">
                  {shares.slice(0, 6).map((share) => (
                    <a
                      key={share.token}
                      href={`${getPublicBaseUrl()}/share/${share.token}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded border px-2 py-1 text-xs hover:bg-muted"
                    >
                      {share.title} · {new Date(share.createdAt).toLocaleString()}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No shared drafts yet.</p>
              )}
              {socialPack ? (
                <div className="space-y-2">
                  <label className="space-y-1 text-xs text-muted-foreground">
                    LinkedIn
                    <Textarea value={socialPack.linkedin} readOnly className="min-h-16" />
                  </label>
                  <Button size="sm" variant="outline" onClick={() => copyText(socialPack.linkedin)}>
                    <Copy />
                    Copy LinkedIn
                  </Button>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    X
                    <Textarea value={socialPack.x} readOnly className="min-h-16" />
                  </label>
                  <Button size="sm" variant="outline" onClick={() => copyText(socialPack.x)}>
                    <Copy />
                    Copy X
                  </Button>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Portfolio About
                    <Textarea value={socialPack.portfolio} readOnly className="min-h-16" />
                  </label>
                  <Button size="sm" variant="outline" onClick={() => copyText(socialPack.portfolio)}>
                    <Copy />
                    Copy Portfolio
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Click Social Sync to generate platform copy.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Power User Mode</CardTitle>
              <CardDescription>Command palette, shortcuts, and JSON import/export.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={powerUserMode ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPowerUserMode((current) => !current)}
                >
                  <Keyboard />
                  {powerUserMode ? "Enabled" : "Disabled"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setCommandPaletteOpen((current) => !current)}>
                  <WandSparkles />
                  Command Palette
                </Button>
                <Button size="sm" variant="outline" onClick={exportStateJson}>
                  Export JSON
                </Button>
                <Button size="sm" variant="outline" onClick={importStateJson}>
                  Import JSON
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Shortcuts: {powerUserMode ? "Cmd/Ctrl+S Save, Cmd/Ctrl+G Generate, Cmd/Ctrl+P Publish, Cmd/Ctrl+K Palette" : "Enable mode to activate shortcuts"}
              </p>
              <Textarea
                value={jsonStateEditor}
                onChange={(event) => setJsonStateEditor(event.target.value)}
                className="min-h-28 font-mono text-[11px]"
                placeholder="Exported state JSON appears here."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Pack</CardTitle>
              <CardDescription>README + social bio + portfolio about + recruiter summary.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {exportPack ? (
                <>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Social Bio
                    <Textarea value={exportPack.socialBio} readOnly className="min-h-16" />
                  </label>
                  <Button size="sm" variant="outline" onClick={() => copyText(exportPack.socialBio)}>
                    <Copy />
                    Copy Bio
                  </Button>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Portfolio About
                    <Textarea value={exportPack.portfolioAbout} readOnly className="min-h-20" />
                  </label>
                  <Button size="sm" variant="outline" onClick={() => copyText(exportPack.portfolioAbout)}>
                    <Copy />
                    Copy About
                  </Button>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    Recruiter Summary
                    <Textarea value={exportPack.recruiterSummary} readOnly className="min-h-20" />
                  </label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyText(exportPack.recruiterSummary)}
                  >
                    <Copy />
                    Copy Summary
                  </Button>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">Click Export Pack to generate cross-platform copy.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Badge + Link Verification</CardTitle>
              <CardDescription>Validate external links used in your markdown.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {linkCheck ? (
                <>
                  <p className="text-muted-foreground">
                    Checked {linkCheck.total} links, broken: {linkCheck.brokenCount}
                  </p>
                  <div className="space-y-1">
                    {linkCheck.statuses.map((status) => (
                      <div key={status.url} className="rounded border px-2 py-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={status.ok ? "text-primary" : "text-destructive"}>
                            {status.ok ? "OK" : "Broken"}
                          </span>
                          <span className="text-muted-foreground">{status.status || "-"}</span>
                        </div>
                        <p className="truncate text-muted-foreground">{status.url}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">Run Verify Links to check for broken URLs.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sync Logs</CardTitle>
              <CardDescription>Recent publish/sync activity.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {publishLogs.length ? (
                publishLogs.slice(0, 6).map((log) => (
                  <div key={log._id} className="rounded border px-2 py-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className={log.status === "success" ? "text-primary" : "text-destructive"}>
                        {log.status}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {log.repository ? (
                      <p className="truncate text-muted-foreground">
                        {log.repository}:{log.targetPath ?? "README.md"} ({log.mode ?? "direct"})
                      </p>
                    ) : null}
                    {log.commitSha ? <p className="truncate text-muted-foreground">Commit: {log.commitSha}</p> : null}
                    {log.commitUrl ? (
                      <a
                        className="inline-flex items-center gap-1 text-primary underline"
                        href={log.commitUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View commit
                        <ExternalLink className="size-3" />
                      </a>
                    ) : null}
                    {log.error ? <p className="text-destructive">{log.error}</p> : null}
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No syncs yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {commandPaletteOpen ? (
        <Card className="fixed right-4 bottom-4 z-50 w-full max-w-md border shadow-2xl">
          <CardHeader>
            <CardTitle className="text-sm">Command Palette</CardTitle>
            <CardDescription>Quick actions for power users.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button size="sm" variant="outline" onClick={() => void handleGenerate()}>
              Generate
            </Button>
            <Button size="sm" variant="outline" onClick={() => void handleSave()}>
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => void handlePublish()}>
              Publish
            </Button>
            <Button size="sm" variant="outline" onClick={() => setCommandPaletteOpen(false)}>
              Close
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
