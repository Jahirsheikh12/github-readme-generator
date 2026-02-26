import type {
  BrandKit,
  LayoutOptions,
  OnboardingProfile,
  PersonaMode,
  ReadmeTheme,
  RefreshSchedule,
  RepoSummaryMode,
  SyncTarget,
  ThemeDesigner,
} from "@/lib/types";

export type ReadmeStyle = "default" | "minimal" | "detailed";

const README_STYLE_SET = new Set<ReadmeStyle>(["default", "minimal", "detailed"]);
const PERSONA_MODE_SET = new Set<PersonaMode>(["developer", "recruiter"]);
const README_THEME_SET = new Set<ReadmeTheme>([
  "engineer",
  "aiBuilder",
  "frontend",
  "devrel",
  "founder",
]);
const REPO_SUMMARY_MODE_SET = new Set<RepoSummaryMode>([
  "technical",
  "business",
  "simple",
  "recruiter",
]);

export const DEFAULT_BRAND_KIT: BrandKit = {
  accentColor: "#16a34a",
  fontFamily: "JetBrains Mono",
};

export const DEFAULT_ONBOARDING_PROFILE: OnboardingProfile = {
  goal: "Showcase my best work and technical depth.",
  tone: "professional",
  audience: "developers",
};

export const DEFAULT_THEME_DESIGNER: ThemeDesigner = {
  spacing: 2,
  headingStyle: "classic",
  badgeStyle: "flat",
  dividerStyle: "none",
  cardStyle: "compact",
};

export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  mode: "single",
  statsAside: false,
};

export const DEFAULT_REFRESH_SCHEDULE: RefreshSchedule = {
  enabled: false,
  frequency: "weekly",
  weekday: 1,
  dayOfMonth: 1,
  hourUtc: 9,
  autoPublish: false,
};

export function normalizeReadmeStyle(
  value: unknown,
  fallback: ReadmeStyle = "default",
): ReadmeStyle {
  if (typeof value === "string" && README_STYLE_SET.has(value as ReadmeStyle)) {
    return value as ReadmeStyle;
  }
  return fallback;
}

export function normalizePersonaMode(
  value: unknown,
  fallback: PersonaMode = "developer",
): PersonaMode {
  if (typeof value === "string" && PERSONA_MODE_SET.has(value as PersonaMode)) {
    return value as PersonaMode;
  }
  return fallback;
}

export function normalizeReadmeTheme(
  value: unknown,
  fallback: ReadmeTheme = "engineer",
): ReadmeTheme {
  if (typeof value === "string" && README_THEME_SET.has(value as ReadmeTheme)) {
    return value as ReadmeTheme;
  }
  return fallback;
}

export function normalizeRepoSummaryMode(
  value: unknown,
  fallback: RepoSummaryMode = "technical",
): RepoSummaryMode {
  if (typeof value === "string" && REPO_SUMMARY_MODE_SET.has(value as RepoSummaryMode)) {
    return value as RepoSummaryMode;
  }
  return fallback;
}

export function buildDefaultSyncTarget(username?: string | null): SyncTarget {
  const normalizedUsername =
    typeof username === "string" && username.trim().length > 0 ? username.trim() : "";

  return {
    repository: normalizedUsername
      ? `${normalizedUsername}/${normalizedUsername}`
      : "",
    path: "README.md",
    mode: "direct",
  };
}

export function parseCommaSeparatedValues(input: string): string[] {
  return input
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}
