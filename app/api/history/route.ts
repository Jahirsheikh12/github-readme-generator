import { NextRequest, NextResponse } from "next/server";

import {
  handleApiError,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";

export async function GET(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "history", 30, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const convex = getConvexClient();
    const [generations, publishLogs, shares] = await Promise.all([
      convex.query(convexFunctions.generations.listByUserId, {
        userId: context.user._id,
        limit: 20,
      }),
      convex.query(convexFunctions.publishLogs.listByUserId, {
        userId: context.user._id,
        limit: 10,
      }),
      convex.query(convexFunctions.publicShares.listByUserId, {
        userId: context.user._id,
        limit: 10,
      }),
    ]);

    return NextResponse.json({
      generations,
      publishLogs,
      shares,
    });
  } catch (error) {
    return handleApiError(error, "Unexpected history fetch error");
  }
}
