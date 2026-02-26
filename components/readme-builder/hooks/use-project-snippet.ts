import { useCallback, useMemo, useState } from "react";

import { getPublicBaseUrl } from "@/lib/app-url";
import type { GithubFacts } from "@/lib/types";

function buildProjectSnippet(
  facts: GithubFacts | null,
  repoName: string,
  accentColor: string,
) {
  if (!facts || !repoName) {
    return "";
  }

  const repo = facts.pinnedRepos.find((item) => item.name === repoName);
  if (!repo) {
    return "";
  }

  const params = new URLSearchParams({
    name: repo.name,
    description: repo.description,
    language: repo.languages[0] ?? "TypeScript",
    stars: String(repo.stars),
    forks: String(repo.forks),
    accent: accentColor,
  });

  const cardUrl = `${getPublicBaseUrl()}/api/project-card?${params.toString()}`;
  return `[![${repo.name} card](${cardUrl})](${repo.url})`;
}

export function useProjectSnippet(
  facts: GithubFacts | null,
  accentColor: string,
) {
  const [selectedProjectNameState, setSelectedProjectNameState] = useState("");

  const selectedProjectName = useMemo(() => {
    if (!facts?.pinnedRepos.length) {
      return "";
    }

    const isSelectedValid = facts.pinnedRepos.some(
      (repo) => repo.name === selectedProjectNameState,
    );

    return isSelectedValid
      ? selectedProjectNameState
      : (facts.pinnedRepos[0]?.name ?? "");
  }, [facts, selectedProjectNameState]);

  const projectSnippet = useMemo(
    () => buildProjectSnippet(facts, selectedProjectName, accentColor),
    [accentColor, facts, selectedProjectName],
  );

  const setSelectedProjectName = useCallback((repoName: string) => {
    setSelectedProjectNameState(repoName);
  }, []);

  const generateProjectSnippet = useCallback((repoName: string) => {
    setSelectedProjectNameState(repoName);
  }, []);

  return {
    selectedProjectName,
    setSelectedProjectName,
    projectSnippet,
    generateProjectSnippet,
  };
}
