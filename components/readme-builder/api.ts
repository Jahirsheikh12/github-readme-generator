import { requestJson } from "@/lib/request-json";
import type { GithubFacts, PersonaMode, ReadmeBlock, SocialSyncPack, SyncTarget } from "@/lib/types";
import type {
  CreateShareResponse,
  ExportPackResponse,
  GenerateResponse,
  LinkCheckResponse,
  PersistPayload,
  PublishResponse,
  RepositoryOption,
  SaveResponse,
  SocialSyncResponse,
} from "./types";

export async function fetchRepositoryOptions() {
  const payload = await requestJson<{ repositories: RepositoryOption[] }>("/api/repos");
  return payload.repositories ?? [];
}

export async function generateReadme(payload: PersistPayload) {
  return requestJson<GenerateResponse>("/api/generate", {
    method: "POST",
    body: payload,
  });
}

export async function saveReadme(args: {
  persistPayload: PersistPayload;
  blocks: ReadmeBlock[];
  facts: GithubFacts | null;
  versionLabel?: string;
  versionTags?: string[];
}) {
  const { persistPayload, blocks, facts, versionLabel, versionTags } = args;

  return requestJson<SaveResponse>("/api/blocks", {
    method: "PATCH",
    body: {
      ...persistPayload,
      blocks,
      facts,
      versionLabel,
      versionTags: versionTags?.length ? versionTags : undefined,
    },
  });
}

export async function publishReadme(args: { markdown: string; target: SyncTarget }) {
  return requestJson<PublishResponse>("/api/publish", {
    method: "POST",
    body: args,
  });
}

export async function exportPack(args: {
  markdown: string;
  personaMode: PersonaMode;
  facts: GithubFacts | null;
}) {
  return requestJson<ExportPackResponse>("/api/export-pack", {
    method: "POST",
    body: args,
  });
}

export async function verifyLinks(markdown: string) {
  return requestJson<LinkCheckResponse>("/api/quality/links", {
    method: "POST",
    body: { markdown },
  });
}

export async function generateSocialPack(args: {
  facts: GithubFacts | null;
  personaMode: PersonaMode;
}) {
  const payload = await requestJson<SocialSyncResponse>("/api/social-sync", {
    method: "POST",
    body: args,
  });

  return payload.pack as SocialSyncPack;
}

export async function createShare(args: { title: string; markdown: string }) {
  return requestJson<CreateShareResponse>("/api/share", {
    method: "POST",
    body: args,
  });
}
