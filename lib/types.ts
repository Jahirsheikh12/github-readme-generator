export type BlockType =
  | "header"
  | "about"
  | "techStack"
  | "featuredProjects"
  | "stats"
  | "links"
  | "custom";

export type BlockVariant = "default" | "minimal" | "detailed";
export type PersonaMode = "developer" | "recruiter";
export type ReadmeTheme =
  | "engineer"
  | "aiBuilder"
  | "frontend"
  | "devrel"
  | "founder";
export type PublishMode = "direct" | "pull_request";
export type RefreshFrequency = "weekly" | "monthly";
export type RepoSummaryMode = "technical" | "business" | "simple" | "recruiter";
export type LayoutMode = "single" | "split" | "hero";
export type HeadingStyle = "classic" | "emoji" | "minimal";
export type BadgeStyle = "flat" | "forTheBadge";
export type DividerStyle = "none" | "line" | "spark";
export type CardStyle = "compact" | "rich";
export type SocialPlatform = "linkedin" | "x" | "portfolio";

export interface BrandKit {
  accentColor: string;
  fontFamily: string;
  logoUrl?: string;
  tagline?: string;
}

export interface OnboardingProfile {
  goal: string;
  tone: "professional" | "friendly" | "bold";
  audience: "recruiters" | "developers" | "founders";
  completedAt?: number;
}

export interface ThemeDesigner {
  spacing: number;
  headingStyle: HeadingStyle;
  badgeStyle: BadgeStyle;
  dividerStyle: DividerStyle;
  cardStyle: CardStyle;
}

export interface LayoutOptions {
  mode: LayoutMode;
  statsAside: boolean;
}

export interface ReadmeVariant {
  id: string;
  name: string;
  selectedStyle: BlockVariant;
  personaMode: PersonaMode;
  theme: ReadmeTheme;
  blocks: ReadmeBlock[];
  markdown: string;
  updatedAt: number;
}

export interface AssetLibraryItem {
  id: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface SyncTarget {
  repository: string;
  path: string;
  mode: PublishMode;
}

export interface RefreshSchedule {
  enabled: boolean;
  frequency: RefreshFrequency;
  weekday: number;
  dayOfMonth: number;
  hourUtc: number;
  autoPublish: boolean;
  nextRunAt?: number;
  lastRunAt?: number;
}

export interface ReadmeBlock {
  id: string;
  type: BlockType;
  title: string;
  enabled: boolean;
  variant: BlockVariant;
  locked: boolean;
  content: string;
}

export interface GithubRepoFacts {
  name: string;
  nameWithOwner: string;
  url: string;
  description: string;
  topics: string[];
  languages: string[];
  stars: number;
  forks: number;
}

export interface GithubActivityFact {
  id: string;
  type: string;
  repo: string;
  url: string;
  createdAt: string;
}

export interface GithubFacts {
  githubId: string;
  username: string;
  name: string;
  avatarUrl: string;
  bio: string;
  blog?: string;
  company?: string;
  location?: string;
  profileUrl: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  totalContributions: number;
  currentStreakDays: number;
  longestStreakDays: number;
  recentActivity: GithubActivityFact[];
  pinnedRepos: GithubRepoFacts[];
  topLanguages: string[];
  extractedAt: number;
}

export interface ReadmeQualityCategory {
  key: "readability" | "scannability" | "cta" | "recruiterFit" | "accessibility";
  label: string;
  score: number;
  maxScore: number;
  summary: string;
  fixes: string[];
}

export interface ReadmeScore {
  score: number;
  suggestions: string[];
  categories: ReadmeQualityCategory[];
}

export interface GenerationSnapshot {
  _id: string;
  generatedMd: string;
  score?: number;
  label?: string;
  tags?: string[];
  createdAt: number;
}

export interface PublishSnapshot {
  _id: string;
  status: string;
  commitSha?: string;
  commitUrl?: string;
  repository?: string;
  targetPath?: string;
  mode?: PublishMode;
  error?: string;
  createdAt: number;
}

export interface ExportPack {
  readme: string;
  socialBio: string;
  portfolioAbout: string;
  recruiterSummary: string;
}

export interface RecommendationItem {
  id: string;
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
}

export interface ShareSnapshot {
  token: string;
  title: string;
  markdown: string;
  createdAt: number;
}

export interface SocialSyncPack {
  linkedin: string;
  x: string;
  portfolio: string;
}
