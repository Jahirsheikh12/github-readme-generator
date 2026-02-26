import type React from "react";
import {
  Command,
  Copy,
  ExternalLink,
  FileJson,
  FolderOpen,
  History,
  ImageIcon,
  Layers,
  Link2,
  Loader2,
  Plus,
  Share2,
  Sparkles,
  Undo2,
} from "lucide-react";

import { SectionLabel } from "@/components/readme-builder/section-label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  LinkCheckResponse,
} from "@/components/readme-builder/types";
import type {
  AssetLibraryItem,
  ExportPack,
  GenerationSnapshot,
  GithubFacts,
  PublishSnapshot,
  ReadmeVariant,
  ShareSnapshot,
  SocialSyncPack,
} from "@/lib/types";

type RightUtilityPanelsProps = {
  variantName: string;
  setVariantName: React.Dispatch<React.SetStateAction<string>>;
  onSaveCurrentVariant: () => void;
  variants: ReadmeVariant[];
  onLoadVariant: (variant: ReadmeVariant) => void;
  generations: GenerationSnapshot[];
  onRollbackGeneration: (generation: GenerationSnapshot) => void;
  assetTitle: string;
  setAssetTitle: React.Dispatch<React.SetStateAction<string>>;
  assetContent: string;
  setAssetContent: React.Dispatch<React.SetStateAction<string>>;
  onAddAssetToLibrary: () => void;
  assets: AssetLibraryItem[];
  onInsertAsset: (asset: AssetLibraryItem) => void;
  facts: GithubFacts | null;
  selectedProjectName: string;
  setSelectedProjectName: (repoName: string) => void;
  onGenerateProjectSnippet: (repoName: string) => void;
  projectSnippet: string;
  onCopyText: (value: string) => Promise<void>;
  shareTitle: string;
  setShareTitle: React.Dispatch<React.SetStateAction<string>>;
  onCreateShare: () => Promise<void>;
  isCreatingShare: boolean;
  markdown: string;
  shares: ShareSnapshot[];
  socialPack: SocialSyncPack | null;
  powerUserMode: boolean;
  setPowerUserMode: React.Dispatch<React.SetStateAction<boolean>>;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onExportStateJson: () => void;
  onImportStateJson: () => void;
  jsonStateEditor: string;
  setJsonStateEditor: React.Dispatch<React.SetStateAction<string>>;
  exportPack: ExportPack | null;
  linkCheck: LinkCheckResponse | null;
  publishLogs: PublishSnapshot[];
  publicBaseUrl: string;
};

export function RightUtilityPanels({
  variantName,
  setVariantName,
  onSaveCurrentVariant,
  variants,
  onLoadVariant,
  generations,
  onRollbackGeneration,
  assetTitle,
  setAssetTitle,
  assetContent,
  setAssetContent,
  onAddAssetToLibrary,
  assets,
  onInsertAsset,
  facts,
  selectedProjectName,
  setSelectedProjectName,
  onGenerateProjectSnippet,
  projectSnippet,
  onCopyText,
  shareTitle,
  setShareTitle,
  onCreateShare,
  isCreatingShare,
  markdown,
  shares,
  socialPack,
  powerUserMode,
  setPowerUserMode,
  setCommandPaletteOpen,
  onExportStateJson,
  onImportStateJson,
  jsonStateEditor,
  setJsonStateEditor,
  exportPack,
  linkCheck,
  publishLogs,
  publicBaseUrl,
}: RightUtilityPanelsProps) {
  return (
    <>
      <Card>
        <CardHeader>
          <SectionLabel icon={Layers}>Versions</SectionLabel>
          <CardTitle>Variants + Rollback</CardTitle>
          <CardDescription>Keep multiple versions and restore any snapshot.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-[1fr_auto]">
            <Input
              value={variantName}
              onChange={(event) => setVariantName(event.target.value)}
              placeholder="Variant name"
            />
            <Button size="sm" onClick={onSaveCurrentVariant}>
              <Layers className="size-3.5" />
              Save Variant
            </Button>
          </div>
          {variants.length ? (
            <div className="space-y-1.5">
              {variants.map((variant) => (
                <div
                  key={variant.id}
                  className="flex items-center justify-between rounded-lg border border-border/30 bg-muted/10 px-3 py-2 text-xs"
                >
                  <span className="text-foreground">{variant.name}</span>
                  <Button size="xs" variant="outline" onClick={() => onLoadVariant(variant)}>
                    Load
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No saved variants yet.</p>
          )}

          <div className="space-y-1.5 pt-2">
            <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <History className="size-3 text-primary" /> Version History
            </p>
            {generations.length ? (
              generations.slice(0, 8).map((generation) => (
                <div
                  key={generation._id}
                  className="rounded-lg border border-border/30 bg-muted/10 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {new Date(generation.createdAt).toLocaleString()} · {generation.score ?? "-"}/100
                    </span>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => onRollbackGeneration(generation)}
                    >
                      <Undo2 className="size-3" />
                      Rollback
                    </Button>
                  </div>
                  {generation.label ? (
                    <p className="mt-0.5 text-muted-foreground">{generation.label}</p>
                  ) : null}
                  {generation.tags?.length ? (
                    <p className="mt-0.5 text-muted-foreground/70">
                      Tags: {generation.tags.join(", ")}
                    </p>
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
          <SectionLabel icon={FolderOpen}>Assets</SectionLabel>
          <CardTitle>Asset Library</CardTitle>
          <CardDescription>Store reusable snippets and insert into your README.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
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
          <Button size="sm" variant="outline" onClick={onAddAssetToLibrary}>
            <Plus className="size-3.5" />
            Add Asset
          </Button>
          {assets.length ? (
            <div className="space-y-1.5">
              {assets.slice(0, 10).map((asset) => (
                <div
                  key={asset.id}
                  className="rounded-lg border border-border/30 bg-muted/10 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground">{asset.title}</span>
                    <Button size="xs" variant="outline" onClick={() => onInsertAsset(asset)}>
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
          <SectionLabel icon={ImageIcon}>Cards</SectionLabel>
          <CardTitle>Project Card Generator</CardTitle>
          <CardDescription>Generate featured project card markdown snippets.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          <select
            value={selectedProjectName}
            onChange={(event) => {
              setSelectedProjectName(event.target.value);
              onGenerateProjectSnippet(event.target.value);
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
            onClick={() => onGenerateProjectSnippet(selectedProjectName)}
          >
            Generate Snippet
          </Button>
          <Textarea
            value={projectSnippet}
            readOnly
            className="min-h-20 bg-background/30 font-mono text-[11px]"
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={!projectSnippet}
            onClick={() => void onCopyText(projectSnippet)}
          >
            <Copy className="size-3.5" />
            Copy Snippet
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionLabel icon={Share2}>Sharing</SectionLabel>
          <CardTitle>Public Share + Social Sync</CardTitle>
          <CardDescription>Share drafts and sync profile copy to social channels.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          <div className="grid gap-2 md:grid-cols-[1fr_auto]">
            <Input
              value={shareTitle}
              onChange={(event) => setShareTitle(event.target.value)}
            />
            <Button
              size="sm"
              onClick={() => void onCreateShare()}
              disabled={isCreatingShare || !markdown}
            >
              {isCreatingShare ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Share2 className="size-3.5" />
              )}
              Share
            </Button>
          </div>
          {shares.length ? (
            <div className="space-y-1.5">
              {shares.slice(0, 6).map((share) => (
                <a
                  key={share.token}
                  href={`${publicBaseUrl}/share/${share.token}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg border border-border/30 bg-muted/10 px-3 py-2 text-xs text-muted-foreground transition hover:bg-muted/20 hover:text-foreground"
                >
                  {share.title} · {new Date(share.createdAt).toLocaleString()}
                </a>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No shared drafts yet.</p>
          )}
          {socialPack ? (
            <div className="space-y-2.5 pt-2">
              {[
                { label: "LinkedIn", value: socialPack.linkedin },
                { label: "X", value: socialPack.x },
                { label: "Portfolio About", value: socialPack.portfolio },
              ].map((item) => (
                <div key={item.label}>
                  <label className="space-y-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">{item.label}</span>
                    <Textarea value={item.value} readOnly className="min-h-16 bg-background/30" />
                  </label>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-1.5"
                    onClick={() => void onCopyText(item.value)}
                  >
                    <Copy className="size-3.5" />
                    Copy {item.label}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Click Social Sync to generate platform copy.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionLabel icon={Command}>Power Mode</SectionLabel>
          <CardTitle>Power User Mode</CardTitle>
          <CardDescription>Command palette, shortcuts, and JSON import/export.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={powerUserMode ? "default" : "outline"}
              size="sm"
              onClick={() => setPowerUserMode((current) => !current)}
            >
              {powerUserMode ? "Enabled" : "Disabled"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setCommandPaletteOpen((current) => !current)}>
              <Command className="size-3.5" />
              Palette
            </Button>
            <Button size="sm" variant="outline" onClick={onExportStateJson}>
              <FileJson className="size-3.5" />
              Export
            </Button>
            <Button size="sm" variant="outline" onClick={onImportStateJson}>
              <FileJson className="size-3.5" />
              Import
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {powerUserMode
              ? "Cmd/Ctrl+S Save, Cmd/Ctrl+G Generate, Cmd/Ctrl+P Publish, Cmd/Ctrl+K Palette"
              : "Enable mode to activate shortcuts"}
          </p>
          <Textarea
            value={jsonStateEditor}
            onChange={(event) => setJsonStateEditor(event.target.value)}
            className="min-h-24 bg-background/30 font-mono text-[11px]"
            placeholder="Exported state JSON appears here."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionLabel icon={Sparkles}>Export</SectionLabel>
          <CardTitle>Export Pack</CardTitle>
          <CardDescription>README + social bio + portfolio about + recruiter summary.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {exportPack ? (
            <>
              {[
                { label: "Social Bio", value: exportPack.socialBio },
                { label: "Portfolio About", value: exportPack.portfolioAbout },
                { label: "Recruiter Summary", value: exportPack.recruiterSummary },
              ].map((item) => (
                <div key={item.label}>
                  <label className="space-y-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">{item.label}</span>
                    <Textarea value={item.value} readOnly className="min-h-16 bg-background/30" />
                  </label>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-1.5"
                    onClick={() => void onCopyText(item.value)}
                  >
                    <Copy className="size-3.5" />
                    Copy
                  </Button>
                </div>
              ))}
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Click Export Pack to generate cross-platform copy.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionLabel icon={Link2}>Verification</SectionLabel>
          <CardTitle>Badge + Link Verification</CardTitle>
          <CardDescription>Validate external links in your markdown.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          {linkCheck ? (
            <>
              <p className="text-muted-foreground">
                Checked {linkCheck.total} links, broken: {linkCheck.brokenCount}
              </p>
              <div className="space-y-1.5">
                {linkCheck.statuses.map((status) => (
                  <div
                    key={status.url}
                    className="rounded-lg border border-border/30 bg-muted/10 px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={status.ok ? "text-emerald-400" : "text-destructive"}>
                        {status.ok ? "OK" : "Broken"}
                      </span>
                      <span className="text-muted-foreground">{status.status || "-"}</span>
                    </div>
                    <p className="mt-0.5 truncate text-muted-foreground">{status.url}</p>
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
          <SectionLabel icon={History}>Activity</SectionLabel>
          <CardTitle>Sync Logs</CardTitle>
          <CardDescription>Recent publish/sync activity.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {publishLogs.length ? (
            publishLogs.slice(0, 6).map((log) => (
              <div
                key={log._id}
                className="rounded-lg border border-border/30 bg-muted/10 px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={log.status === "success" ? "text-emerald-400" : "text-destructive"}
                  >
                    {log.status}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
                {log.repository ? (
                  <p className="mt-0.5 truncate text-muted-foreground">
                    {log.repository}:{log.targetPath ?? "README.md"} ({log.mode ?? "direct"})
                  </p>
                ) : null}
                {log.commitSha ? (
                  <p className="truncate text-muted-foreground">Commit: {log.commitSha}</p>
                ) : null}
                {log.commitUrl ? (
                  <a
                    className="mt-1 inline-flex items-center gap-1 text-primary underline"
                    href={log.commitUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View commit
                    <ExternalLink className="size-3" />
                  </a>
                ) : null}
                {log.error ? <p className="mt-0.5 text-destructive">{log.error}</p> : null}
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">No syncs yet.</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
