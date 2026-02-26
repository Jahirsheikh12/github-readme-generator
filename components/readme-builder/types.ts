import type { ReadmeStyle } from "@/lib/readme";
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
  RefreshSchedule,
  RepoSummaryMode,
  ShareSnapshot,
  SocialSyncPack,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

export type BuilderProps = {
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

export type PersistPayload = {
  selectedStyle: ReadmeStyle;
  personaMode: PersonaMode;
  theme: ReadmeTheme;
  brandKit: BrandKit;
  syncTarget: SyncTarget;
  refreshSchedule: RefreshSchedule;
  onboarding: OnboardingProfile;
  designTokens: ThemeDesigner;
  layoutOptions: LayoutOptions;
  repoSummaryMode: RepoSummaryMode;
  variants: ReadmeVariant[];
  assets: AssetLibraryItem[];
};

export type GenerateResponse = {
  facts: GithubFacts;
  blocks: ReadmeBlock[];
  markdown: string;
  score: number;
  suggestions: string[];
  generationId: string;
  generatedAt: number;
};

export type SaveResponse = {
  blocks: ReadmeBlock[];
  markdown: string;
  score: number;
  suggestions: string[];
  generationId: string;
  savedAt: number;
};

export type PublishResponse = {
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

export type RepositoryOption = {
  id: number;
  fullName: string;
  name: string;
  private: boolean;
  htmlUrl: string;
  defaultBranch: string;
};

export type LinkCheckResult = {
  url: string;
  ok: boolean;
  status: number;
};

export type LinkCheckResponse = {
  total: number;
  brokenCount: number;
  statuses: LinkCheckResult[];
};

export type CreateShareResponse = {
  token: string;
  shareUrl: string;
  createdAt: number;
};

export type ExportPackResponse = {
  pack: ExportPack;
};

export type SocialSyncResponse = {
  pack: SocialSyncPack;
};
