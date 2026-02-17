import { getConfiguredPublicBaseUrl } from "@/lib/app-url";
import type {
  AssetLibraryItem,
  BrandKit,
  ExportPack,
  GithubFacts,
  GithubRepoFacts,
  LayoutOptions,
  OnboardingProfile,
  PersonaMode,
  RecommendationItem,
  RepoSummaryMode,
  SocialSyncPack,
  ThemeDesigner,
  ReadmeBlock,
  ReadmeScore,
  ReadmeTheme,
  RefreshSchedule,
} from "@/lib/types";

export type ReadmeStyle = "default" | "minimal" | "detailed";

export type ReadmeEngineOptions = {
  personaMode?: PersonaMode;
  theme?: ReadmeTheme;
  brandKit?: BrandKit | null;
  designTokens?: ThemeDesigner | null;
  layoutOptions?: LayoutOptions | null;
  onboarding?: OnboardingProfile | null;
  repoSummaryMode?: RepoSummaryMode;
};

export type TemplatePreset = {
  id: string;
  name: string;
  description: string;
  selectedStyle: ReadmeStyle;
  personaMode: PersonaMode;
  theme: ReadmeTheme;
  repoSummaryMode: RepoSummaryMode;
  designTokens: ThemeDesigner;
  onboarding: OnboardingProfile;
};

const titleByType: Record<ReadmeBlock["type"], string> = {
  header: "Header",
  about: "About",
  techStack: "Tech Stack",
  featuredProjects: "Featured Projects",
  stats: "Stats",
  links: "Links",
  custom: "Custom",
};

const THEME_META: Record<ReadmeTheme, { heading: string; accent: string; tone: string }> = {
  engineer: { heading: "Engineer", accent: "0e9f6e", tone: "impact-driven software" },
  aiBuilder: { heading: "AI Builder", accent: "0ea5e9", tone: "LLM-powered product systems" },
  frontend: { heading: "Frontend", accent: "f59e0b", tone: "pixel-precise UI systems" },
  devrel: { heading: "DevRel", accent: "2563eb", tone: "developer education and advocacy" },
  founder: { heading: "Founder", accent: "dc2626", tone: "high-velocity product execution" },
};

const DEFAULT_BRAND_KIT: BrandKit = {
  accentColor: "#16a34a",
  fontFamily: "JetBrains Mono",
};

const DEFAULT_DESIGN_TOKENS: ThemeDesigner = {
  spacing: 2,
  headingStyle: "classic",
  badgeStyle: "flat",
  dividerStyle: "none",
  cardStyle: "compact",
};

const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  mode: "single",
  statsAside: false,
};

const DEFAULT_ONBOARDING: OnboardingProfile = {
  goal: "Showcase my best work and technical depth.",
  tone: "professional",
  audience: "developers",
};

const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "ai-launcher",
    name: "AI Launcher",
    description: "Fast-moving AI product profile optimized for startup and founder visibility.",
    selectedStyle: "detailed",
    personaMode: "developer",
    theme: "aiBuilder",
    repoSummaryMode: "business",
    designTokens: {
      spacing: 2,
      headingStyle: "emoji",
      badgeStyle: "forTheBadge",
      dividerStyle: "spark",
      cardStyle: "rich",
    },
    onboarding: {
      goal: "Show AI product execution, shipped experiments, and growth impact.",
      tone: "bold",
      audience: "founders",
    },
  },
  {
    id: "hire-ready",
    name: "Hire Ready",
    description: "Recruiter-focused profile with strong CTA and outcomes.",
    selectedStyle: "default",
    personaMode: "recruiter",
    theme: "engineer",
    repoSummaryMode: "recruiter",
    designTokens: {
      spacing: 2,
      headingStyle: "classic",
      badgeStyle: "flat",
      dividerStyle: "line",
      cardStyle: "compact",
    },
    onboarding: {
      goal: "Convert recruiter profile views into inbound interviews.",
      tone: "professional",
      audience: "recruiters",
    },
  },
  {
    id: "community-devrel",
    name: "Community DevRel",
    description: "Audience-building profile for speaking, writing, and community work.",
    selectedStyle: "detailed",
    personaMode: "developer",
    theme: "devrel",
    repoSummaryMode: "simple",
    designTokens: {
      spacing: 3,
      headingStyle: "emoji",
      badgeStyle: "forTheBadge",
      dividerStyle: "spark",
      cardStyle: "rich",
    },
    onboarding: {
      goal: "Attract collaboration, speaking, and teaching opportunities.",
      tone: "friendly",
      audience: "developers",
    },
  },
  {
    id: "frontend-showcase",
    name: "Frontend Showcase",
    description: "Design-heavy layout to highlight UI craft and shipped interfaces.",
    selectedStyle: "default",
    personaMode: "developer",
    theme: "frontend",
    repoSummaryMode: "technical",
    designTokens: {
      spacing: 2,
      headingStyle: "minimal",
      badgeStyle: "flat",
      dividerStyle: "line",
      cardStyle: "rich",
    },
    onboarding: {
      goal: "Highlight UI systems, accessibility, and polished frontend execution.",
      tone: "professional",
      audience: "developers",
    },
  },
];

function createBlock(
  type: ReadmeBlock["type"],
  content: string,
  overrides?: Partial<ReadmeBlock>,
): ReadmeBlock {
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 10)}`,
    type,
    title: titleByType[type],
    enabled: true,
    variant: "default",
    locked: false,
    content,
    ...overrides,
  };
}

function normalizeOptions(options?: ReadmeEngineOptions) {
  return {
    personaMode: options?.personaMode ?? "developer",
    theme: options?.theme ?? "engineer",
    brandKit: options?.brandKit ?? DEFAULT_BRAND_KIT,
    designTokens: options?.designTokens ?? DEFAULT_DESIGN_TOKENS,
    layoutOptions: options?.layoutOptions ?? DEFAULT_LAYOUT_OPTIONS,
    onboarding: options?.onboarding ?? DEFAULT_ONBOARDING,
    repoSummaryMode: options?.repoSummaryMode ?? "technical",
  };
}

function withHeadingStyle(heading: string, tokens: ThemeDesigner) {
  if (!heading.startsWith("##")) {
    return heading;
  }
  const text = heading.replace(/^#+\s*/, "");
  if (tokens.headingStyle === "emoji") {
    return `## ✨ ${text}`;
  }
  if (tokens.headingStyle === "minimal") {
    return `### ${text}`;
  }
  return heading;
}

function dividerFor(tokens: ThemeDesigner) {
  if (tokens.dividerStyle === "line") {
    return "\n---\n";
  }
  if (tokens.dividerStyle === "spark") {
    return "\n***\n";
  }
  return "\n\n";
}

function summaryForRepo(repo: GithubRepoFacts, mode: RepoSummaryMode) {
  if (mode === "simple") {
    return repo.description || "A practical project with clear outcomes.";
  }
  if (mode === "business") {
    return `${repo.description} Focused on delivering user value quickly with measurable iteration speed.`;
  }
  if (mode === "recruiter") {
    return `${repo.description} Demonstrates production ownership, collaboration, and delivery quality.`;
  }
  return `${repo.description} Built with ${repo.languages.slice(0, 3).join(", ") || "modern tooling"}.`;
}

function fallbackBio(
  facts: GithubFacts,
  personaMode: PersonaMode,
  theme: ReadmeTheme,
  onboarding: OnboardingProfile,
) {
  if (facts.bio) {
    return facts.bio;
  }

  if (personaMode === "recruiter") {
    return `I build and ship ${THEME_META[theme].tone} with measurable outcomes.`;
  }

  return onboarding.goal || `A developer building with ${facts.topLanguages[0] ?? "modern web tools"}.`;
}

function formatRecentActivity(facts: GithubFacts) {
  if (!facts.recentActivity.length) {
    return "- Recent public activity not available.";
  }

  return facts.recentActivity
    .slice(0, 4)
    .map((event) => `- ${event.type} on [${event.repo}](${event.url})`)
    .join("\n");
}

function buildBadgeMarkdown(
  label: string,
  message: string,
  color: string,
  tokens: ThemeDesigner,
  logo?: string,
  logoColor = "white",
) {
  const style = tokens.badgeStyle === "forTheBadge" ? "for-the-badge" : "flat";
  const base = `https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(message)}-${color}`;
  const params = new URLSearchParams({
    style,
  });
  if (logo) {
    params.set("logo", logo);
    params.set("logoColor", logoColor);
  }
  return `![${label}](${base}?${params.toString()})`;
}

export function generateSmartBadges(
  facts: GithubFacts,
  theme: ReadmeTheme,
  personaMode: PersonaMode,
  designTokens: ThemeDesigner = DEFAULT_DESIGN_TOKENS,
) {
  const badges = [
    buildBadgeMarkdown("Profile", THEME_META[theme].heading, THEME_META[theme].accent, designTokens),
    buildBadgeMarkdown("Followers", String(facts.followers), "1f6feb", designTokens, "github"),
    buildBadgeMarkdown("Public Repos", String(facts.publicRepos), "0ea5e9", designTokens, "github"),
  ];

  if (facts.totalContributions > 0) {
    badges.push(
      buildBadgeMarkdown("Contributions", String(facts.totalContributions), "16a34a", designTokens, "git"),
    );
  }

  if (personaMode === "recruiter") {
    badges.push(buildBadgeMarkdown("Open To", "Opportunities", "9333ea", designTokens, "linkedin"));
  } else {
    badges.push(buildBadgeMarkdown("Focus", "Open Source", "f59e0b", designTokens, "githubsponsors"));
  }

  return badges;
}

function buildProjectCards(facts: GithubFacts, options: ReturnType<typeof normalizeOptions>) {
  const repos = facts.pinnedRepos.slice(0, 4);
  if (!repos.length) {
    return "No pinned repositories found yet.";
  }

  const baseUrl = getConfiguredPublicBaseUrl();
  const compactCards = repos.map((repo) => {
    if (!baseUrl || options.designTokens.cardStyle === "compact") {
      return `[![${repo.name} card](https://github-readme-stats.vercel.app/api/pin/?username=${facts.username}&repo=${repo.name}&hide_border=true)](${repo.url})`;
    }

    const params = new URLSearchParams({
      name: repo.name,
      description: repo.description,
      language: repo.languages[0] ?? "TypeScript",
      stars: String(repo.stars),
      forks: String(repo.forks),
      accent: options.brandKit.accentColor,
    });
    return `[![${repo.name} card](${baseUrl}/api/project-card?${params.toString()})](${repo.url})`;
  });

  return compactCards.join("\n");
}

function calculateInsightCards(facts: GithubFacts) {
  const starPerRepo = facts.publicRepos ? (facts.totalStars / facts.publicRepos).toFixed(1) : "0";
  const activityScore = Math.min(100, facts.recentActivity.length * 12 + facts.currentStreakDays);
  return [
    `- Velocity Score: **${activityScore}/100**`,
    `- Stars per Repo: **${starPerRepo}**`,
    `- Current Streak: **${facts.currentStreakDays} days**`,
    `- Total Contributions: **${facts.totalContributions}**`,
  ].join("\n");
}

export function createSectionBlock(
  type: ReadmeBlock["type"],
  facts: GithubFacts,
  options?: ReadmeEngineOptions,
) {
  return createBlock(type, generateBlockContent(type, facts, options));
}

export function generateBlockContent(
  type: ReadmeBlock["type"],
  facts: GithubFacts,
  options?: ReadmeEngineOptions,
) {
  const normalized = normalizeOptions(options);
  const badges = generateSmartBadges(
    facts,
    normalized.theme,
    normalized.personaMode,
    normalized.designTokens,
  );

  switch (type) {
    case "header":
      return [
        `# Hi, I'm ${facts.name} 👋`,
        "",
        fallbackBio(facts, normalized.personaMode, normalized.theme, normalized.onboarding),
        "",
        badges.join(" "),
        "",
        `> Brand: **${normalized.brandKit.fontFamily}** · Accent: \`${normalized.brandKit.accentColor}\`${normalized.brandKit.tagline ? ` · ${normalized.brandKit.tagline}` : ""}`,
      ].join("\n");

    case "about":
      return [
        withHeadingStyle("## About Me", normalized.designTokens),
        "",
        `- Goal: ${normalized.onboarding.goal}`,
        `- GitHub: [@${facts.username}](https://github.com/${facts.username})`,
        `- Followers: **${facts.followers}** | Following: **${facts.following}**`,
        `- Public repositories: **${facts.publicRepos}**`,
        `- Total stars across repos: **${facts.totalStars}**`,
        `- Contribution streak: **${facts.currentStreakDays} days** (best ${facts.longestStreakDays})`,
        facts.location ? `- Location: ${facts.location}` : "- Location: Remote",
        facts.company ? `- Company: ${facts.company}` : "- Company: Independent",
        "",
        "### Recent Activity",
        formatRecentActivity(facts),
      ].join("\n");

    case "techStack":
      return [
        withHeadingStyle("## Tech Stack", normalized.designTokens),
        "",
        facts.topLanguages.length
          ? facts.topLanguages.map((lang) => `- ${lang}`).join("\n")
          : "- JavaScript\n- TypeScript\n- HTML\n- CSS",
      ].join("\n");

    case "featuredProjects":
      return [
        withHeadingStyle("## Featured Projects", normalized.designTokens),
        "",
        buildProjectCards(facts, normalized),
        "",
        facts.pinnedRepos.length
          ? facts.pinnedRepos
              .slice(0, 6)
              .map(
                (repo) =>
                  `### [${repo.name}](${repo.url})\n${summaryForRepo(repo, normalized.repoSummaryMode)}\n\n- Topics: ${repo.topics.join(", ") || "N/A"}\n- Stars: ${repo.stars} | Forks: ${repo.forks}`,
              )
              .join("\n\n")
          : "",
      ].join("\n");

    case "stats":
      return [
        withHeadingStyle("## GitHub Stats", normalized.designTokens),
        "",
        `![${facts.username}'s GitHub stats](https://github-readme-stats.vercel.app/api?username=${facts.username}&show_icons=true&hide_border=true)`,
        `![Top Languages](https://github-readme-stats.vercel.app/api/top-langs/?username=${facts.username}&layout=compact&hide_border=true)`,
        `![Streak](https://streak-stats.demolab.com?user=${facts.username}&hide_border=true)`,
        "",
        "### Insights",
        calculateInsightCards(facts),
      ].join("\n");

    case "links":
      return [
        withHeadingStyle("## Links", normalized.designTokens),
        "",
        `- GitHub Profile: ${facts.profileUrl}`,
        `- Portfolio: ${facts.blog || "Add your portfolio URL here"}`,
        `- LinkedIn: Add your LinkedIn URL here`,
        `- Contact: ${normalized.personaMode === "recruiter" ? "Open to recruiter outreach." : "Open to collaboration."}`,
      ].join("\n");

    case "custom":
      return [
        withHeadingStyle("## Now", normalized.designTokens),
        "",
        `- Building: ${facts.pinnedRepos[0]?.name ?? "new experiments"}`,
        `- Learning: ${facts.topLanguages[0] ?? "advanced engineering practices"}`,
        `- Reach me for: ${normalized.personaMode === "recruiter" ? "team opportunities and leadership roles." : "open-source and product collaborations."}`,
      ].join("\n");

    default:
      return "";
  }
}

export function createDefaultBlocks(
  facts: GithubFacts,
  selectedStyle: ReadmeStyle = "default",
  options?: ReadmeEngineOptions,
): ReadmeBlock[] {
  const normalized = normalizeOptions(options);
  const base = [
    createBlock("header", generateBlockContent("header", facts, normalized)),
    createBlock("about", generateBlockContent("about", facts, normalized)),
    createBlock("techStack", generateBlockContent("techStack", facts, normalized)),
    createBlock("featuredProjects", generateBlockContent("featuredProjects", facts, normalized)),
    createBlock("stats", generateBlockContent("stats", facts, normalized)),
    createBlock("links", generateBlockContent("links", facts, normalized)),
    createBlock("custom", generateBlockContent("custom", facts, normalized), {
      enabled: selectedStyle === "detailed" || normalized.personaMode === "recruiter",
    }),
  ];

  if (selectedStyle === "minimal") {
    return base.map((block) => {
      if (block.type === "stats" || block.type === "custom") {
        return { ...block, enabled: false, variant: "minimal" };
      }
      return { ...block, variant: "minimal" };
    });
  }

  if (selectedStyle === "detailed") {
    return base.map((block) => ({ ...block, variant: "detailed", enabled: true }));
  }

  return base;
}

export function regenerateBlock(
  block: ReadmeBlock,
  facts: GithubFacts,
  options?: ReadmeEngineOptions,
): ReadmeBlock {
  if (block.locked) {
    return block;
  }

  return {
    ...block,
    content: generateBlockContent(block.type, facts, options),
  };
}

export function renderMarkdown(
  blocks: ReadmeBlock[],
  options?: {
    designTokens?: ThemeDesigner | null;
    layoutOptions?: LayoutOptions | null;
  },
) {
  const normalizedTokens = options?.designTokens ?? DEFAULT_DESIGN_TOKENS;
  const layout = options?.layoutOptions ?? DEFAULT_LAYOUT_OPTIONS;
  const enabledBlocks = blocks.filter((block) => block.enabled);
  let enabled = enabledBlocks.map((block) => block.content.trim()).filter(Boolean);

  if (!enabled.length) {
    return "";
  }

  if (layout.statsAside) {
    const statsBlock = enabledBlocks.find((block) => block.type === "stats");
    if (statsBlock?.content) {
      const stats = statsBlock.content.trim().replaceAll("\n", "<br/>");
      enabled = [
        `<aside><sub>Quick Stats</sub><br/>${stats}</aside>`,
        ...enabled.filter((content) => content !== statsBlock.content.trim()),
      ];
    }
  }

  const divider = dividerFor(normalizedTokens);

  if (layout.mode === "split" && enabled.length >= 2) {
    const left = enabled[0].replaceAll("\n", "<br/>");
    const right = enabled[1].replaceAll("\n", "<br/>");
    const split = `<table><tr><td valign="top" width="52%">${left}</td><td valign="top" width="48%">${right}</td></tr></table>`;
    return [split, ...enabled.slice(2)].join(divider.repeat(Math.max(1, normalizedTokens.spacing)));
  }

  if (layout.mode === "hero") {
    const hero = `> ### ${enabled[0].split("\n")[0]?.replace(/^#+\s*/, "") ?? "Profile"}\n> ${enabled[0]
      .split("\n")
      .slice(1, 3)
      .join(" ")}`;
    return [hero, ...enabled.slice(1)].join(divider.repeat(Math.max(1, normalizedTokens.spacing)));
  }

  return enabled.join(divider.repeat(Math.max(1, normalizedTokens.spacing)));
}

function countRegex(markdown: string, pattern: RegExp) {
  return (markdown.match(pattern) ?? []).length;
}

export function extractMarkdownLinks(markdown: string) {
  const matches = markdown.match(/\[[^\]]+\]\((https?:\/\/[^)]+)\)/g) ?? [];
  return matches
    .map((match) => {
      const urlMatch = match.match(/\((https?:\/\/[^)]+)\)/);
      return urlMatch?.[1] ?? "";
    })
    .filter(Boolean);
}

function createAccessibilityFixes(markdown: string) {
  const fixes: string[] = [];
  let score = 20;

  const imageAlts = [...markdown.matchAll(/!\[([^\]]*)\]\([^)]+\)/g)].map((match) => match[1] ?? "");
  const missingAltCount = imageAlts.filter((alt) => !alt.trim()).length;
  if (missingAltCount > 0) {
    score -= Math.min(8, missingAltCount * 2);
    fixes.push("Add descriptive alt text to all markdown images.");
  }

  const heading2 = countRegex(markdown, /^## /gm);
  const heading3 = countRegex(markdown, /^### /gm);
  if (heading3 > 0 && heading2 === 0) {
    score -= 6;
    fixes.push("Avoid jumping heading levels; add level-2 headings before level-3 headings.");
  }

  const veryLongLine = markdown
    .split("\n")
    .some((line) => line.length > 130 && !line.includes("http://") && !line.includes("https://"));
  if (veryLongLine) {
    score -= 4;
    fixes.push("Wrap very long paragraphs to improve mobile readability.");
  }

  const markdownHtmlRatio = countRegex(markdown, /<[^>]+>/g);
  if (markdownHtmlRatio > 16) {
    score -= 3;
    fixes.push("Reduce heavy HTML usage for cleaner GitHub markdown rendering.");
  }

  return { score: Math.max(0, score), fixes };
}

export function scoreReadme(
  markdown: string,
  blocks: ReadmeBlock[],
  personaMode: PersonaMode = "developer",
): ReadmeScore {
  const enabledTypes = new Set(blocks.filter((block) => block.enabled).map((block) => block.type));
  const links = extractMarkdownLinks(markdown);
  const headings = countRegex(markdown, /^## /gm);
  const lists = countRegex(markdown, /^\s*-\s+/gm);
  const ctaSignals = ["contact", "reach", "open to", "collaborat", "hire"].some((token) =>
    markdown.toLowerCase().includes(token),
  );

  const readabilityFixes: string[] = [];
  let readability = 20;
  if (markdown.length < 700) {
    readability -= 6;
    readabilityFixes.push("Expand outcomes: add 2-3 achievement bullets with numbers.");
  }
  if (countRegex(markdown, /!\[[^\]]*\]\(/g) < 2) {
    readability -= 3;
    readabilityFixes.push("Add 1-2 visual elements (stats cards or project cards) for scanning.");
  }
  if (!enabledTypes.has("about")) {
    readability -= 5;
    readabilityFixes.push("Enable the About section and summarize your current focus.");
  }

  const scannabilityFixes: string[] = [];
  let scannability = 20;
  if (headings < 4) {
    scannability -= 8;
    scannabilityFixes.push("Use at least 4 section headings to break up content.");
  }
  if (lists < 8) {
    scannability -= 4;
    scannabilityFixes.push("Add concise bullet points in About, Stack, and Links.");
  }
  if (!enabledTypes.has("featuredProjects")) {
    scannability -= 4;
    scannabilityFixes.push("Enable Featured Projects and highlight 2-4 repos.");
  }

  const ctaFixes: string[] = [];
  let cta = 20;
  if (links.length < 3) {
    cta -= 8;
    ctaFixes.push("Add at least 3 actionable links (GitHub, Portfolio, LinkedIn/email).");
  }
  if (!ctaSignals) {
    cta -= 6;
    ctaFixes.push("Add a direct call-to-action: collaboration, hiring, or speaking.");
  }
  if (!enabledTypes.has("links")) {
    cta -= 3;
    ctaFixes.push("Enable Links and include contact channels.");
  }

  const recruiterFixes: string[] = [];
  let recruiterFit = 20;
  if (personaMode === "recruiter") {
    if (!/impact|results|delivered|reduced|improved/i.test(markdown)) {
      recruiterFit -= 7;
      recruiterFixes.push("Add impact language with business outcomes and metrics.");
    }
    if (!/open to|hiring|opportunities|available/i.test(markdown)) {
      recruiterFit -= 6;
      recruiterFixes.push("State role preference and availability clearly.");
    }
  } else if (!/open source|collaboration|community/i.test(markdown)) {
    recruiterFit -= 4;
    recruiterFixes.push("Mention open-source/community signal for discoverability.");
  }

  const accessibility = createAccessibilityFixes(markdown);

  const categories = [
    {
      key: "readability" as const,
      label: "Readability",
      score: Math.max(0, readability),
      maxScore: 20,
      summary:
        readability >= 16
          ? "Strong narrative and clarity."
          : "Add more context and outcomes to improve readability.",
      fixes: readabilityFixes,
    },
    {
      key: "scannability" as const,
      label: "Scannability",
      score: Math.max(0, scannability),
      maxScore: 20,
      summary:
        scannability >= 16
          ? "Structure is easy to skim."
          : "Improve sectioning and concise bullet density.",
      fixes: scannabilityFixes,
    },
    {
      key: "cta" as const,
      label: "CTA Clarity",
      score: Math.max(0, cta),
      maxScore: 20,
      summary:
        cta >= 16
          ? "Call-to-action and links are clear."
          : "Improve conversion by clarifying next-step links.",
      fixes: ctaFixes,
    },
    {
      key: "recruiterFit" as const,
      label: "Recruiter Fit",
      score: Math.max(0, recruiterFit),
      maxScore: 20,
      summary:
        recruiterFit >= 16
          ? "Signals are strong for recruiter scanning."
          : "Add outcomes and role clarity for recruiter audiences.",
      fixes: recruiterFixes,
    },
    {
      key: "accessibility" as const,
      label: "Accessibility",
      score: accessibility.score,
      maxScore: 20,
      summary:
        accessibility.score >= 16
          ? "Accessible and mobile-friendly markdown structure."
          : "Improve accessibility and rendering reliability.",
      fixes: accessibility.fixes,
    },
  ];

  const suggestions = categories.flatMap((category) => category.fixes).slice(0, 10);
  const score = categories.reduce((sum, category) => sum + category.score, 0);

  return {
    score: Math.max(0, Math.min(100, score)),
    suggestions,
    categories,
  };
}

export function buildRecommendations(
  markdown: string,
  score: ReadmeScore,
  facts: GithubFacts | null,
  assets: AssetLibraryItem[],
): RecommendationItem[] {
  const items: RecommendationItem[] = [];

  if (score.score < 70) {
    items.push({
      id: "quality-drop",
      title: "Quality Score Needs Attention",
      detail: "Fix top diagnostics before your next publish to improve profile conversion.",
      priority: "high",
    });
  }

  if (facts && facts.pinnedRepos.length < 2) {
    items.push({
      id: "pin-more-repos",
      title: "Pin More Repositories",
      detail: "Add at least 2 pinned repos on GitHub to enrich Featured Projects automatically.",
      priority: "medium",
    });
  }

  if (!/open to|contact|reach/i.test(markdown)) {
    items.push({
      id: "add-cta",
      title: "Add a Clear CTA",
      detail: "Include a direct contact line so visitors know how to engage with you.",
      priority: "high",
    });
  }

  if (!assets.length) {
    items.push({
      id: "start-assets",
      title: "Create Your Asset Library",
      detail: "Save reusable snippets so you can build and personalize variants faster.",
      priority: "low",
    });
  }

  return items.slice(0, 6);
}

function startOfNextMonth(from: Date) {
  return new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 1, 0, 0, 0, 0));
}

export function computeNextScheduleRun(schedule: RefreshSchedule, fromTime = Date.now()) {
  const now = new Date(fromTime);

  if (!schedule.enabled) {
    return undefined;
  }

  if (schedule.frequency === "weekly") {
    const next = new Date(now);
    const currentDow = next.getUTCDay();
    let delta = schedule.weekday - currentDow;
    if (delta < 0 || (delta === 0 && next.getUTCHours() >= schedule.hourUtc)) {
      delta += 7;
    }
    next.setUTCDate(next.getUTCDate() + delta);
    next.setUTCHours(schedule.hourUtc, 0, 0, 0);
    return next.getTime();
  }

  const nextMonth = startOfNextMonth(now);
  const day = Math.max(1, Math.min(28, schedule.dayOfMonth));
  const target = new Date(
    Date.UTC(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth(), day, schedule.hourUtc, 0, 0, 0),
  );
  return target.getTime();
}

export function buildExportPack(
  facts: GithubFacts,
  markdown: string,
  personaMode: PersonaMode,
): ExportPack {
  const socialBio = `${facts.name} | ${facts.topLanguages.slice(0, 3).join(" • ")} | ${personaMode === "recruiter" ? "Open to roles" : "Building in public"}`;
  const portfolioAbout = `${facts.name} is a ${personaMode === "recruiter" ? "results-driven engineer" : "developer"} with ${facts.publicRepos} public repositories, ${facts.totalStars} total stars, and a focus on ${facts.topLanguages.slice(0, 4).join(", ")}.`;
  const recruiterSummary = [
    `${facts.name} delivers software with measurable outcomes.`,
    `Public repos: ${facts.publicRepos}, total stars: ${facts.totalStars}, contributions: ${facts.totalContributions}.`,
    `Recent focus: ${facts.pinnedRepos[0]?.name ?? "open-source and product engineering"}.`,
  ].join(" ");

  return {
    readme: markdown,
    socialBio,
    portfolioAbout,
    recruiterSummary,
  };
}

export function buildSocialSyncPack(facts: GithubFacts, personaMode: PersonaMode): SocialSyncPack {
  return {
    linkedin: `${facts.name} | ${facts.topLanguages.slice(0, 3).join(" • ")} | ${personaMode === "recruiter" ? "Open to opportunities" : "Open to collaboration"}`,
    x: `${facts.name} building with ${facts.topLanguages.slice(0, 2).join(" + ")} | ${facts.totalStars} stars across ${facts.publicRepos} repos`,
    portfolio: `${facts.name} focuses on ${facts.topLanguages.slice(0, 4).join(", ")} and has shipped ${facts.publicRepos}+ public repositories with ${facts.totalStars} cumulative stars.`,
  };
}

export function buildMarkdownDiff(previousMarkdown: string, currentMarkdown: string) {
  const previous = previousMarkdown.split("\n");
  const current = currentMarkdown.split("\n");
  const max = Math.max(previous.length, current.length);
  const lines: string[] = [];

  for (let index = 0; index < max; index += 1) {
    const before = previous[index] ?? "";
    const after = current[index] ?? "";
    if (before === after) {
      lines.push(`  ${after}`);
      continue;
    }
    if (before) {
      lines.push(`- ${before}`);
    }
    if (after) {
      lines.push(`+ ${after}`);
    }
  }

  return lines.join("\n");
}

export function getTemplatePresets() {
  return TEMPLATE_PRESETS;
}
