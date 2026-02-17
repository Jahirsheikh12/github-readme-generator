import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { fetchUserRepositoryOptions, GithubApiError } from "@/lib/github";

export async function GET(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "repos", 30, 60_000);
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

    const token = decryptAccessToken(context.user.accessTokenEnc as string);
    const repositories = await fetchUserRepositoryOptions(token);
    return NextResponse.json({ repositories });
  } catch (error) {
    if (error instanceof GithubApiError) {
      return NextResponse.json(
        { error: `GitHub repository fetch failed: ${error.message}` },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected repository fetch error" },
      { status: 500 },
    );
  }
}
