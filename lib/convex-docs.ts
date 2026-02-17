import type { GithubFacts, ReadmeBlock } from "@/lib/types";

export interface ConvexUserDoc {
  _id: string;
  githubId: string;
  username: string;
  name?: string;
  avatarUrl?: string;
  email?: string;
  bio?: string;
  accessTokenEnc: string;
  createdAt: number;
  updatedAt: number;
}

export interface ConvexProfileDoc {
  _id: string;
  userId: string;
  selectedStyle: string;
  personaMode?: string;
  theme?: string;
  brandKit?: {
    accentColor: string;
    fontFamily: string;
    logoUrl?: string;
    tagline?: string;
  };
  syncTarget?: {
    repository: string;
    path: string;
    mode: string;
  };
  refreshSchedule?: {
    enabled: boolean;
    frequency: string;
    weekday: number;
    dayOfMonth: number;
    hourUtc: number;
    autoPublish: boolean;
    nextRunAt?: number;
    lastRunAt?: number;
  };
  onboarding?: {
    goal: string;
    tone: string;
    audience: string;
    completedAt?: number;
  };
  designTokens?: {
    spacing: number;
    headingStyle: string;
    badgeStyle: string;
    dividerStyle: string;
    cardStyle: string;
  };
  layoutOptions?: {
    mode: string;
    statsAside: boolean;
  };
  repoSummaryMode?: string;
  variants?: Array<{
    id: string;
    name: string;
    selectedStyle: string;
    personaMode: string;
    theme: string;
    blocks: ReadmeBlock[];
    markdown: string;
    updatedAt: number;
  }>;
  assets?: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: number;
  }>;
  blocks: ReadmeBlock[];
  lastGeneratedMd?: string;
  lastScore?: number;
  updatedAt: number;
}

export interface ConvexGenerationDoc {
  _id: string;
  userId: string;
  facts: GithubFacts;
  generatedMd: string;
  score?: number;
  label?: string;
  tags?: string[];
  createdAt: number;
}

export interface ConvexPublishLogDoc {
  _id: string;
  userId: string;
  status: string;
  commitSha?: string;
  commitUrl?: string;
  repository?: string;
  targetPath?: string;
  mode?: string;
  error?: string;
  createdAt: number;
}

export interface ConvexPublicShareDoc {
  _id: string;
  userId: string;
  token: string;
  title: string;
  markdown: string;
  createdAt: number;
}
