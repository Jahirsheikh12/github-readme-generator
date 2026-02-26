import { useEffect, useState } from "react";

import { fetchRepositoryOptions } from "@/components/readme-builder/api";
import type { RepositoryOption } from "@/components/readme-builder/types";

export function useRepoOptions() {
  const [repoOptions, setRepoOptions] = useState<RepositoryOption[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const options = await fetchRepositoryOptions();
        setRepoOptions(options);
      } catch {
        // Keep builder usable if repo fetch fails.
      }
    }

    void load();
  }, []);

  return repoOptions;
}
