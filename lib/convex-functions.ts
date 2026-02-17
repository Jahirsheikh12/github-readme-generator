import type { FunctionReference } from "convex/server";

function asQuery(name: string) {
  return name as unknown as FunctionReference<"query">;
}

function asMutation(name: string) {
  return name as unknown as FunctionReference<"mutation">;
}

export const convexFunctions = {
  users: {
    upsert: asMutation("users:upsert"),
    getByGithubId: asQuery("users:getByGithubId"),
    getByUsername: asQuery("users:getByUsername"),
    getById: asQuery("users:getById"),
  },
  profiles: {
    upsert: asMutation("profiles:upsert"),
    getByUserId: asQuery("profiles:getByUserId"),
    listDueSchedules: asQuery("profiles:listDueSchedules"),
    updateRefreshSchedule: asMutation("profiles:updateRefreshSchedule"),
  },
  generations: {
    create: asMutation("generations:create"),
    listByUserId: asQuery("generations:listByUserId"),
    latestByUserId: asQuery("generations:latestByUserId"),
  },
  publishLogs: {
    create: asMutation("publishLogs:create"),
    listByUserId: asQuery("publishLogs:listByUserId"),
  },
  publicShares: {
    create: asMutation("publicShares:create"),
    getByToken: asQuery("publicShares:getByToken"),
    listByUserId: asQuery("publicShares:listByUserId"),
  },
} as const;
