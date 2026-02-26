import { useCallback, useState } from "react";

import { DEFAULT_REFRESH_SCHEDULE } from "@/lib/readme-preferences";
import { computeNextScheduleRun } from "@/lib/readme";
import type { RefreshSchedule } from "@/lib/types";

type RefreshScheduleUpdater =
  | RefreshSchedule
  | ((current: RefreshSchedule) => RefreshSchedule);

function normalizeSchedule(schedule: RefreshSchedule): RefreshSchedule {
  if (!schedule.enabled) {
    return schedule;
  }

  const nextRunAt = computeNextScheduleRun(schedule);
  if (!nextRunAt || schedule.nextRunAt === nextRunAt) {
    return schedule;
  }

  return { ...schedule, nextRunAt };
}

export function useRefreshScheduleState(initialRefreshSchedule?: RefreshSchedule | null) {
  const [refreshSchedule, setRefreshScheduleState] = useState<RefreshSchedule>(
    initialRefreshSchedule ?? { ...DEFAULT_REFRESH_SCHEDULE },
  );

  const setRefreshSchedule = useCallback((updater: RefreshScheduleUpdater) => {
    setRefreshScheduleState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      return normalizeSchedule(next);
    });
  }, []);

  return { refreshSchedule, setRefreshSchedule };
}
