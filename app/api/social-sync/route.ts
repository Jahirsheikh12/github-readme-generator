import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { buildSocialSyncPack } from "@/lib/readme";
import type { GithubFacts, PersonaMode } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const rateLimit = enforceApiRateLimit(request, "social-sync", 20, 60_000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rateLimit.retryAfterMs / 1000)),
          },
        },
      );
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await request.json().catch(() => ({}))) as {
      facts?: GithubFacts;
      personaMode?: PersonaMode;
    };

    const convex = getConvexClient();
    const [profile, latestGeneration] = await Promise.all([
      convex.query(convexFunctions.profiles.getByUserId, { userId: context.user._id }),
      convex.query(convexFunctions.generations.latestByUserId, { userId: context.user._id }),
    ]);

    const facts = payload.facts ?? (latestGeneration?.facts as GithubFacts | undefined);
    if (!facts) {
      return NextResponse.json(
        { error: "Missing GitHub facts. Generate README first." },
        { status: 400 },
      );
    }

    const personaMode: PersonaMode =
      payload.personaMode === "recruiter" || profile?.personaMode === "recruiter"
        ? "recruiter"
        : "developer";

    return NextResponse.json({
      pack: buildSocialSyncPack(facts, personaMode),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected social sync error" },
      { status: 500 },
    );
  }
}
