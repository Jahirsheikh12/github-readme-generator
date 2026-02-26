"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";

import {
  createShare,
  exportPack as buildExportPackPayload,
  generateReadme,
  generateSocialPack,
  publishReadme,
  saveReadme,
  verifyLinks,
} from "@/components/readme-builder/api";
import { ALL_SECTION_TYPES } from "@/components/readme-builder/constants";
import { useProjectSnippet } from "@/components/readme-builder/hooks/use-project-snippet";
import { useRefreshScheduleState } from "@/components/readme-builder/hooks/use-refresh-schedule";
import { useRepoOptions } from "@/components/readme-builder/hooks/use-repo-options";
import { CommandPalette } from "@/components/readme-builder/panels/command-palette";
import { ConfigurationPanel } from "@/components/readme-builder/panels/configuration-panel";
import { EditorPanel } from "@/components/readme-builder/panels/editor-panel";
import { OnboardingPanel } from "@/components/readme-builder/panels/onboarding-panel";
import { PreviewPanel } from "@/components/readme-builder/panels/preview-panel";
import { QualityPanel } from "@/components/readme-builder/panels/quality-panel";
import { RightUtilityPanels } from "@/components/readme-builder/panels/right-utility-panels";
import { TemplatePanel } from "@/components/readme-builder/panels/template-panel";
import type {
  BuilderProps,
  LinkCheckResponse,
  PersistPayload,
} from "@/components/readme-builder/types";
import { byRecent, makeId } from "@/components/readme-builder/utils";
import { getPublicBaseUrl } from "@/lib/app-url";
import {
  buildDefaultSyncTarget,
  DEFAULT_BRAND_KIT,
  DEFAULT_LAYOUT_OPTIONS,
  DEFAULT_ONBOARDING_PROFILE,
  DEFAULT_THEME_DESIGNER,
  normalizeReadmeStyle,
  parseCommaSeparatedValues,
} from "@/lib/readme-preferences";
import {
  buildMarkdownDiff,
  buildRecommendations,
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
    initialBrandKit ?? { ...DEFAULT_BRAND_KIT },
  );
  const [syncTarget, setSyncTarget] = useState<SyncTarget>(
    initialSyncTarget ?? buildDefaultSyncTarget(initialFacts?.username),
  );
  const { refreshSchedule, setRefreshSchedule } = useRefreshScheduleState(initialRefreshSchedule);
  const [onboarding, setOnboarding] = useState<OnboardingProfile>(
    initialOnboarding ?? { ...DEFAULT_ONBOARDING_PROFILE },
  );
  const [designTokens, setDesignTokens] = useState<ThemeDesigner>(
    initialDesignTokens ?? { ...DEFAULT_THEME_DESIGNER },
  );
  const [layoutOptions, setLayoutOptions] = useState<LayoutOptions>(
    initialLayoutOptions ?? { ...DEFAULT_LAYOUT_OPTIONS },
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
  const [previewSurface, setPreviewSurface] = useState<"light" | "dark">("dark");
  const [previewWidth, setPreviewWidth] = useState<"desktop" | "mobile">("desktop");
  const [exportPack, setExportPack] = useState<ExportPack | null>(null);
  const [socialPack, setSocialPack] = useState<SocialSyncPack | null>(null);
  const repoOptions = useRepoOptions();
  const [linkCheck, setLinkCheck] = useState<LinkCheckResponse | null>(null);

  const {
    selectedProjectName,
    setSelectedProjectName,
    projectSnippet,
    generateProjectSnippet,
  } = useProjectSnippet(facts, brandKit.accentColor);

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
  const qualityColor =
    quality.score >= 85 ? "text-emerald-400" : quality.score >= 65 ? "text-amber-400" : "text-red-400";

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

  const persistPayload = useMemo<PersistPayload>(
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
      const payload = await generateReadme(persistPayload);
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
      const versionTags = parseCommaSeparatedValues(versionTagsInput);
      const payload = await saveReadme({
        persistPayload,
        blocks,
        facts,
        versionLabel: versionLabel.trim() || undefined,
        versionTags,
      });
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
      const payload = await publishReadme({ markdown, target: syncTarget });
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
      const payload = await buildExportPackPayload({ markdown, personaMode, facts });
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
      const payload = await verifyLinks(markdown);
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
      const pack = await generateSocialPack({ facts, personaMode });
      setSocialPack(pack);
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
      const payload = await createShare({
        title: shareTitle.trim() || "README Draft",
        markdown,
      });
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
    setSelectedStyle(normalizeReadmeStyle(variant.selectedStyle));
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
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-4"
    >
      <OnboardingPanel
        onboardingOpen={onboardingOpen}
        setOnboardingOpen={setOnboardingOpen}
        onboarding={onboarding}
        setOnboarding={setOnboarding}
        onApplyOnboarding={applyOnboarding}
        disableBusy={disableBusy}
      />

      <TemplatePanel
        templatePresets={templatePresets}
        selectedTemplateId={selectedTemplateId}
        setSelectedTemplateId={setSelectedTemplateId}
        onApplyTemplate={applyTemplate}
        disableBusy={disableBusy}
      />

      <ConfigurationPanel
        selectedStyle={selectedStyle}
        setSelectedStyle={setSelectedStyle}
        personaMode={personaMode}
        setPersonaMode={setPersonaMode}
        theme={theme}
        setTheme={setTheme}
        repoSummaryMode={repoSummaryMode}
        setRepoSummaryMode={setRepoSummaryMode}
        brandKit={brandKit}
        setBrandKit={setBrandKit}
        designTokens={designTokens}
        setDesignTokens={setDesignTokens}
        layoutOptions={layoutOptions}
        setLayoutOptions={setLayoutOptions}
        syncTarget={syncTarget}
        setSyncTarget={setSyncTarget}
        repoOptions={repoOptions}
        refreshSchedule={refreshSchedule}
        setRefreshSchedule={setRefreshSchedule}
        versionLabel={versionLabel}
        setVersionLabel={setVersionLabel}
        versionTagsInput={versionTagsInput}
        setVersionTagsInput={setVersionTagsInput}
        disableBusy={disableBusy}
        isGenerating={isGenerating}
        isSaving={isSaving}
        isPublishing={isPublishing}
        isExportingPack={isExportingPack}
        isCheckingLinks={isCheckingLinks}
        isGeneratingSocial={isGeneratingSocial}
        markdown={markdown}
        blocksLength={blocks.length}
        onGenerate={handleGenerate}
        onSave={handleSave}
        onPublish={handlePublish}
        onCopy={handleCopy}
        onDownload={handleDownload}
        onExportPack={handleExportPack}
        onVerifyLinks={handleVerifyLinks}
        onGenerateSocialPack={handleGenerateSocialPack}
        statusMessage={statusMessage}
      />

      {/* === EDITOR + PREVIEW SPLIT === */}
      <motion.div
        layout
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]"
      >
        <EditorPanel
          blocks={blocks}
          isGenerating={isGenerating}
          newSectionType={newSectionType}
          setNewSectionType={setNewSectionType}
          missingSectionTypes={missingSectionTypes}
          allSectionTypes={ALL_SECTION_TYPES}
          onAddSection={addSection}
          draggingId={draggingId}
          setDraggingId={setDraggingId}
          onReorderBlocks={reorderBlocks}
          onUpdateBlock={updateBlock}
          onMoveBlock={moveBlock}
          onRegenerateBlock={(blockId) => {
            if (!facts) {
              return;
            }
            updateBlock(blockId, (current) =>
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
          canRegenerate={Boolean(facts)}
        />

        {/* RIGHT COLUMN */}
        <div className="space-y-4">
          <PreviewPanel
            markdown={markdown}
            previewSurface={previewSurface}
            setPreviewSurface={setPreviewSurface}
            previewWidth={previewWidth}
            setPreviewWidth={setPreviewWidth}
            diffPreview={diffPreview}
          />

          <QualityPanel
            quality={quality}
            qualityLabel={qualityLabel}
            qualityColor={qualityColor}
            recommendations={recommendations}
          />

          <RightUtilityPanels
            variantName={variantName}
            setVariantName={setVariantName}
            onSaveCurrentVariant={saveCurrentVariant}
            variants={variants}
            onLoadVariant={loadVariant}
            generations={generations}
            onRollbackGeneration={rollbackGeneration}
            assetTitle={assetTitle}
            setAssetTitle={setAssetTitle}
            assetContent={assetContent}
            setAssetContent={setAssetContent}
            onAddAssetToLibrary={addAssetToLibrary}
            assets={assets}
            onInsertAsset={insertAsset}
            facts={facts}
            selectedProjectName={selectedProjectName}
            setSelectedProjectName={setSelectedProjectName}
            onGenerateProjectSnippet={generateProjectSnippet}
            projectSnippet={projectSnippet}
            onCopyText={copyText}
            shareTitle={shareTitle}
            setShareTitle={setShareTitle}
            onCreateShare={handleCreateShare}
            isCreatingShare={isCreatingShare}
            markdown={markdown}
            shares={shares}
            socialPack={socialPack}
            powerUserMode={powerUserMode}
            setPowerUserMode={setPowerUserMode}
            setCommandPaletteOpen={setCommandPaletteOpen}
            onExportStateJson={exportStateJson}
            onImportStateJson={importStateJson}
            jsonStateEditor={jsonStateEditor}
            setJsonStateEditor={setJsonStateEditor}
            exportPack={exportPack}
            linkCheck={linkCheck}
            publishLogs={publishLogs}
            publicBaseUrl={getPublicBaseUrl()}
          />
        </div>
      </motion.div>

      <CommandPalette
        open={commandPaletteOpen}
        setOpen={setCommandPaletteOpen}
        onGenerate={handleGenerate}
        onSave={handleSave}
        onPublish={handlePublish}
      />
    </motion.div>
  );
}
