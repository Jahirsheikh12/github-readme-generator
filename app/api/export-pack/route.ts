import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { buildExportPack } from "@/lib/readme";
import type { GithubFacts, PersonaMode } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "export-pack", 20, 60_000);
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
      markdown?: string;
      personaMode?: PersonaMode;
      facts?: GithubFacts;
    };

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
    const personaMode =
      payload.personaMode === "recruiter" ||
      profile?.personaMode === "recruiter"
        ? "recruiter"
        : "developer";

    if (!markdown || !facts) {
      return NextResponse.json(
        { error: "Missing README markdown or GitHub facts. Generate first." },
        { status: 400 },
      );
    }

    const pack = buildExportPack(facts, markdown, personaMode);
    return NextResponse.json({ pack });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected export error" },
      { status: 500 },
    );
  }
}
