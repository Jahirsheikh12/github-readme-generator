import "server-only";

import type { GithubActivityFact, GithubFacts, GithubRepoFacts, PublishMode, SyncTarget } from "@/lib/types";

type GithubErrorPayload = {
  message?: string;
};

type CacheEntry<T> = {
  expiresAt: number;
  value: T;
};

type GithubRepositoryResponse = {
  name: string;
  full_name: string;
  html_url: string;
  private: boolean;
  default_branch: string;
};

type GithubRepositorySummary = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  private: boolean;
  default_branch: string;
};

type GithubContentFileResponse = {
  sha: string;
};

type ReadmeWriteResponse = {
  commit?: {
    sha?: string;
    html_url?: string;
  };
  content?: {
    html_url?: string;
  };
};

type GithubRefResponse = {
  object?: {
    sha?: string;
  };
};

type GithubPullRequestResponse = {
  html_url: string;
  number: number;
};

const API_BASE = "https://api.github.com";
const cache = new Map<string, CacheEntry<unknown>>();

function encodeContentPath(path: string) {
  return path
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export class GithubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GithubApiError";
    this.status = status;
  }
}

async function githubRequest<T>(
  token: string,
  path: string,
  init: RequestInit = {},
  cacheTtlMs = 0,
): Promise<T> {
  const method = init.method ?? "GET";
  const cacheKey = `${method}:${path}:${typeof init.body === "string" ? init.body : ""}`;

  if (cacheTtlMs > 0) {
    const existing = cache.get(cacheKey);
    if (existing && existing.expiresAt > Date.now()) {
      return existing.value as T;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "github-profile-readme-generator",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (!response.ok) {
    let message = `GitHub API request failed with ${response.status}`;
    try {
      const payload = (await response.json()) as GithubErrorPayload;
      if (payload.message) {
        message = payload.message;
      }
    } catch {
      // Ignore JSON parse errors.
    }

    throw new GithubApiError(message, response.status);
  }

  const data = (await response.json()) as T;
  if (cacheTtlMs > 0) {
    cache.set(cacheKey, { value: data, expiresAt: Date.now() + cacheTtlMs });
  }

  return data;
}

type ViewerProfileResponse = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  blog: string | null;
  company: string | null;
  location: string | null;
  html_url: string;
  followers: number;
  following: number;
  public_repos: number;
};

type ViewerEventsResponse = Array<{
  id: string;
  type: string;
  repo?: { name?: string };
  created_at?: string;
}>;

type ViewerGraphqlResponse = {
  data?: {
    viewer?: {
      repositories?: {
        totalCount?: number;
        nodes?: Array<{
          name?: string;
          nameWithOwner?: string;
          url?: string;
          description?: string | null;
          stargazerCount?: number;
          forkCount?: number;
          repositoryTopics?: {
            nodes?: Array<{ topic?: { name?: string } }>;
          };
          languages?: {
            nodes?: Array<{ name?: string }>;
          };
        }>;
      };
      pinnedItems?: {
        nodes?: Array<{
          name?: string;
          nameWithOwner?: string;
          url?: string;
          description?: string | null;
          stargazerCount?: number;
          forkCount?: number;
          repositoryTopics?: {
            nodes?: Array<{ topic?: { name?: string } }>;
          };
          languages?: {
            nodes?: Array<{ name?: string }>;
          };
        }>;
      };
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions?: number;
          weeks?: Array<{
            contributionDays?: Array<{
              date?: string;
              contributionCount?: number;
            }>;
          }>;
        };
      };
    };
  };
};

function toRepoFacts(input: {
  name?: string;
  nameWithOwner?: string;
  url?: string;
  description?: string | null;
  stargazerCount?: number;
  forkCount?: number;
  repositoryTopics?: {
    nodes?: Array<{ topic?: { name?: string } }>;
  };
  languages?: {
    nodes?: Array<{ name?: string }>;
  };
}): GithubRepoFacts | null {
  if (!input.name || !input.url) {
    return null;
  }

  return {
    name: input.name,
    nameWithOwner: input.nameWithOwner ?? input.name,
    url: input.url,
    description: input.description ?? "No description provided.",
    topics:
      input.repositoryTopics?.nodes
        ?.map((topicNode) => topicNode.topic?.name)
        .filter((topic): topic is string => Boolean(topic)) ?? [],
    languages:
      input.languages?.nodes
        ?.map((lang) => lang.name)
        .filter((lang): lang is string => Boolean(lang)) ?? [],
    stars: input.stargazerCount ?? 0,
    forks: input.forkCount ?? 0,
  };
}

function computeStreaks(
  weeks: Array<{ contributionDays?: Array<{ date?: string; contributionCount?: number }> }>,
) {
  const days = weeks
    .flatMap((week) => week.contributionDays ?? [])
    .filter((day) => typeof day.date === "string")
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  let longest = 0;
  let current = 0;
  let tail = 0;

  for (const day of days) {
    if ((day.contributionCount ?? 0) > 0) {
      current += 1;
      if (current > longest) {
        longest = current;
      }
    } else {
      current = 0;
    }
  }

  for (let index = days.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    if ((day.contributionCount ?? 0) > 0) {
      tail += 1;
      continue;
    }
    break;
  }

  return { currentStreakDays: tail, longestStreakDays: longest };
}

function toActivity(username: string, events: ViewerEventsResponse): GithubActivityFact[] {
  return events.slice(0, 10).map((event) => {
    const repoName = event.repo?.name ?? `${username}/unknown`;
    return {
      id: event.id,
      type: event.type,
      repo: repoName,
      url: `https://github.com/${repoName}`,
      createdAt: event.created_at ?? new Date().toISOString(),
    };
  });
}

export async function fetchGithubFacts(token: string): Promise<GithubFacts> {
  const profile = await githubRequest<ViewerProfileResponse>(token, "/user", {}, 60_000);

  const graphPayload = {
    query: `
      query ViewerReadmeFacts {
        viewer {
          repositories(first: 50, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: {field: UPDATED_AT, direction: DESC}) {
            totalCount
            nodes {
              name
              nameWithOwner
              url
              description
              stargazerCount
              forkCount
              repositoryTopics(first: 10) {
                nodes {
                  topic { name }
                }
              }
              languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
                nodes { name }
              }
            }
          }
          pinnedItems(first: 6, types: REPOSITORY) {
            nodes {
              ... on Repository {
                name
                nameWithOwner
                url
                description
                stargazerCount
                forkCount
                repositoryTopics(first: 10) {
                  nodes {
                    topic { name }
                  }
                }
                languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
                  nodes { name }
                }
              }
            }
          }
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }
    `,
  };

  const [graph, events] = await Promise.all([
    githubRequest<ViewerGraphqlResponse>(
      token,
      "/graphql",
      { method: "POST", body: JSON.stringify(graphPayload) },
      60_000,
    ),
    githubRequest<ViewerEventsResponse>(
      token,
      `/users/${profile.login}/events/public?per_page=10`,
      {},
      20_000,
    ),
  ]);

  const repoNodes = graph.data?.viewer?.repositories?.nodes ?? [];
  const repos = repoNodes.map((node) => toRepoFacts(node ?? {})).filter((repo): repo is GithubRepoFacts => Boolean(repo));
  const pinnedNodes = graph.data?.viewer?.pinnedItems?.nodes ?? [];
  const pinnedRepos = pinnedNodes
    .map((node) => toRepoFacts(node ?? {}))
    .filter((repo): repo is GithubRepoFacts => Boolean(repo));

  const topLanguages = [...new Set(repos.flatMap((repo) => repo.languages))]
    .filter(Boolean)
    .slice(0, 12);

  const totalStars = repos.reduce((sum, repo) => sum + repo.stars, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks, 0);

  const contributionCalendar = graph.data?.viewer?.contributionsCollection?.contributionCalendar;
  const streak = computeStreaks(contributionCalendar?.weeks ?? []);

  return {
    githubId: String(profile.id),
    username: profile.login,
    name: profile.name ?? profile.login,
    avatarUrl: profile.avatar_url,
    bio: profile.bio ?? "",
    blog: profile.blog ?? "",
    company: profile.company ?? "",
    location: profile.location ?? "",
    profileUrl: profile.html_url,
    followers: profile.followers,
    following: profile.following,
    publicRepos: profile.public_repos ?? graph.data?.viewer?.repositories?.totalCount ?? repos.length,
    totalStars,
    totalForks,
    totalContributions: contributionCalendar?.totalContributions ?? 0,
    currentStreakDays: streak.currentStreakDays,
    longestStreakDays: streak.longestStreakDays,
    recentActivity: toActivity(profile.login, events),
    pinnedRepos,
    topLanguages,
    extractedAt: Date.now(),
  };
}

export async function fetchUserRepositoryOptions(token: string): Promise<
  Array<{
    id: number;
    fullName: string;
    name: string;
    private: boolean;
    htmlUrl: string;
    defaultBranch: string;
  }>
> {
  const repos = await githubRequest<GithubRepositorySummary[]>(
    token,
    "/user/repos?per_page=100&type=owner&sort=updated",
    {},
    60_000,
  );

  return repos.map((repo) => ({
    id: repo.id,
    fullName: repo.full_name,
    name: repo.name,
    private: repo.private,
    htmlUrl: repo.html_url,
    defaultBranch: repo.default_branch,
  }));
}

function normalizeSyncTarget(username: string, target?: SyncTarget) {
  const repository = target?.repository?.trim() || `${username}/${username}`;
  const path = target?.path?.trim() || "README.md";
  const mode: PublishMode = target?.mode === "pull_request" ? "pull_request" : "direct";

  const parts = repository.split("/").filter(Boolean);
  if (parts.length !== 2) {
    throw new Error("Repository must be in owner/repo format.");
  }

  return {
    owner: parts[0],
    repo: parts[1],
    repository: `${parts[0]}/${parts[1]}`,
    path,
    mode,
  };
}

export async function ensureProfileRepository(token: string, username: string) {
  return ensureTargetRepository(token, username, username, true);
}

async function ensureTargetRepository(
  token: string,
  owner: string,
  repo: string,
  createIfMissing: boolean,
) {
  try {
    const existing = await githubRequest<GithubRepositoryResponse>(
      token,
      `/repos/${owner}/${repo}`,
      {},
      20_000,
    );

    return {
      fullName: existing.full_name,
      htmlUrl: existing.html_url,
      private: existing.private,
      defaultBranch: existing.default_branch,
      created: false,
    };
  } catch (error) {
    if (!(error instanceof GithubApiError) || error.status !== 404) {
      throw error;
    }
  }

  if (!createIfMissing) {
    throw new GithubApiError(`Repository ${owner}/${repo} not found.`, 404);
  }

  const created = await githubRequest<GithubRepositoryResponse>(token, "/user/repos", {
    method: "POST",
    body: JSON.stringify({
      name: repo,
      description: "GitHub profile README",
      private: false,
      auto_init: true,
    }),
  });

  return {
    fullName: created.full_name,
    htmlUrl: created.html_url,
    private: created.private,
    defaultBranch: created.default_branch,
    created: true,
  };
}

async function getFileSha(
  token: string,
  owner: string,
  repo: string,
  path: string,
  ref?: string,
) {
  try {
    const response = await githubRequest<GithubContentFileResponse>(
      token,
      `/repos/${owner}/${repo}/contents/${encodeContentPath(path)}${
        ref ? `?ref=${encodeURIComponent(ref)}` : ""
      }`,
    );
    return response.sha;
  } catch (error) {
    if (!(error instanceof GithubApiError) || error.status !== 404) {
      throw error;
    }
    return undefined;
  }
}

async function upsertRepoFile(
  token: string,
  params: {
    owner: string;
    repo: string;
    path: string;
    markdown: string;
    branch: string;
    sha?: string;
    message: string;
  },
) {
  const response = await githubRequest<ReadmeWriteResponse>(
    token,
    `/repos/${params.owner}/${params.repo}/contents/${encodeContentPath(params.path)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        message: params.message,
        content: Buffer.from(params.markdown, "utf8").toString("base64"),
        branch: params.branch,
        sha: params.sha,
      }),
    },
  );

  return {
    commitSha: response.commit?.sha,
    commitUrl: response.commit?.html_url,
    readmeUrl: response.content?.html_url,
  };
}

async function getBranchHeadSha(token: string, owner: string, repo: string, branch: string) {
  const response = await githubRequest<GithubRefResponse>(
    token,
    `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`,
  );
  const sha = response.object?.sha;
  if (!sha) {
    throw new Error(`Unable to resolve HEAD SHA for ${owner}/${repo}:${branch}`);
  }
  return sha;
}

async function createBranch(token: string, owner: string, repo: string, branch: string, sha: string) {
  await githubRequest(
    token,
    `/repos/${owner}/${repo}/git/refs`,
    {
      method: "POST",
      body: JSON.stringify({
        ref: `refs/heads/${branch}`,
        sha,
      }),
    },
  );
}

async function createPullRequest(
  token: string,
  owner: string,
  repo: string,
  base: string,
  head: string,
  title: string,
  body: string,
) {
  const response = await githubRequest<GithubPullRequestResponse>(
    token,
    `/repos/${owner}/${repo}/pulls`,
    {
      method: "POST",
      body: JSON.stringify({
        title,
        head,
        base,
        body,
      }),
    },
  );
  return response;
}

export async function upsertReadmeContent(token: string, username: string, markdown: string) {
  const repository = await ensureProfileRepository(token, username);
  const sha = await getFileSha(token, username, username, "README.md", repository.defaultBranch);
  const result = await upsertRepoFile(token, {
    owner: username,
    repo: username,
    path: "README.md",
    markdown,
    branch: repository.defaultBranch,
    sha,
    message: sha ? "chore: update profile README" : "feat: add profile README",
  });

  return {
    ...result,
    repository,
    mode: "direct" as PublishMode,
    targetPath: "README.md",
  };
}

export async function publishReadmeSync(
  token: string,
  username: string,
  markdown: string,
  target?: SyncTarget,
) {
  const normalized = normalizeSyncTarget(username, target);
  const createIfMissing = normalized.owner === username && normalized.repo === username;
  const repository = await ensureTargetRepository(
    token,
    normalized.owner,
    normalized.repo,
    createIfMissing,
  );

  if (normalized.mode === "direct") {
    const sha = await getFileSha(
      token,
      normalized.owner,
      normalized.repo,
      normalized.path,
      repository.defaultBranch,
    );
    const write = await upsertRepoFile(token, {
      owner: normalized.owner,
      repo: normalized.repo,
      path: normalized.path,
      markdown,
      branch: repository.defaultBranch,
      sha,
      message: sha ? "chore: update README sync" : "feat: add README sync",
    });

    return {
      repository,
      mode: normalized.mode,
      targetPath: normalized.path,
      commitSha: write.commitSha,
      commitUrl: write.commitUrl,
      readmeUrl: write.readmeUrl,
    };
  }

  const baseBranch = repository.defaultBranch;
  const baseSha = await getBranchHeadSha(token, normalized.owner, normalized.repo, baseBranch);
  const branch = `codex/readme-sync-${Date.now()}`;
  await createBranch(token, normalized.owner, normalized.repo, branch, baseSha);

  const existingSha = await getFileSha(token, normalized.owner, normalized.repo, normalized.path, branch);
  const write = await upsertRepoFile(token, {
    owner: normalized.owner,
    repo: normalized.repo,
    path: normalized.path,
    markdown,
    branch,
    sha: existingSha,
    message: "chore: sync README",
  });

  const pr = await createPullRequest(
    token,
    normalized.owner,
    normalized.repo,
    baseBranch,
    branch,
    "chore: sync profile README",
    `Automated README sync to \`${normalized.path}\`.`,
  );

  return {
    repository,
    mode: normalized.mode,
    targetPath: normalized.path,
    commitSha: write.commitSha,
    commitUrl: write.commitUrl,
    readmeUrl: write.readmeUrl,
    pullRequestUrl: pr.html_url,
    pullRequestNumber: pr.number,
  };
}
