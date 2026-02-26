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
import { buildExportPack } from "@/lib/readme";
import type { GithubFacts, PersonaMode } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "export-pack", 20, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      markdown?: string;
      personaMode?: PersonaMode;
      facts?: GithubFacts;
    }>(request, {});

    const convex = getConvexClient();
    const [profile, latestGeneration] = await Promise.all([
      convex.query(convexFunctions.profiles.getByUserId, { userId: context.user._id }),
      convex.query(convexFunctions.generations.latestByUserId, { userId: context.user._id }),
    ]);

    const markdown =
      (typeof payload.markdown === "string" && payload.markdown.trim()) ||
      (profile?.lastGeneratedMd as string | undefined) ||
      (latestGeneration?.generatedMd as string | undefined);
    const facts = payload.facts ?? (latestGeneration?.facts as GithubFacts | undefined);
    const personaMode = normalizePersonaMode(
      payload.personaMode ?? profile?.personaMode,
    );

    if (!markdown || !facts) {
      return badRequestResponse("Missing README markdown or GitHub facts. Generate first.");
    }

    const pack = buildExportPack(facts, markdown, personaMode);
    return NextResponse.json({ pack });
  } catch (error) {
    return handleApiError(error, "Unexpected export error");
  }
}
