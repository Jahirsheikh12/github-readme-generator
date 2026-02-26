import { NextRequest, NextResponse } from "next/server";

import {
  badRequestResponse,
  handleApiError,
  parseJsonBody,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { normalizePersonaMode } from "@/lib/readme-preferences";
import { buildSocialSyncPack } from "@/lib/readme";
import type { GithubFacts, PersonaMode } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const rateLimit = enforceApiRateLimit(request, "social-sync", 20, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      facts?: GithubFacts;
      personaMode?: PersonaMode;
    }>(request, {});

    const convex = getConvexClient();
    const [profile, latestGeneration] = await Promise.all([
      convex.query(convexFunctions.profiles.getByUserId, { userId: context.user._id }),
      convex.query(convexFunctions.generations.latestByUserId, { userId: context.user._id }),
    ]);

    const facts = payload.facts ?? (latestGeneration?.facts as GithubFacts | undefined);
    if (!facts) {
      return badRequestResponse("Missing GitHub facts. Generate README first.");
    }

    const personaMode = normalizePersonaMode(payload.personaMode ?? profile?.personaMode);

    return NextResponse.json({
      pack: buildSocialSyncPack(facts, personaMode),
    });
  } catch (error) {
    return handleApiError(error, "Unexpected social sync error");
  }
}
