import { NextRequest, NextResponse } from "next/server";

import {
  handleGithubApiError,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { fetchUserRepositoryOptions } from "@/lib/github";

export async function GET(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "repos", 30, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const token = decryptAccessToken(context.user.accessTokenEnc as string);
    const repositories = await fetchUserRepositoryOptions(token);
    return NextResponse.json({ repositories });
  } catch (error) {
    return handleGithubApiError(
      error,
      "GitHub repository fetch failed",
      "Unexpected repository fetch error",
    );
  }
}
