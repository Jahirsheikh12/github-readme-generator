import "server-only";

import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { getConvexClient } from "@/lib/convex-client";
import type { ConvexUserDoc } from "@/lib/convex-docs";
import { convexFunctions } from "@/lib/convex-functions";

export async function getAuthenticatedUserContext() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.githubId) {
    return null;
  }

  const convex = getConvexClient();
  const user = (await convex.query(convexFunctions.users.getByGithubId, {
    githubId: session.user.githubId,
  })) as ConvexUserDoc | null;

  if (!user) {
    return null;
  }

  return { session, user };
}
