import { randomBytes } from "crypto";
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

export async function GET(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "share-list", 30, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const convex = getConvexClient();
    const shares = await convex.query(convexFunctions.publicShares.listByUserId, {
      userId: context.user._id,
      limit: 20,
    });
    return NextResponse.json({ shares });
  } catch (error) {
    return handleApiError(error, "Unexpected share fetch error");
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const rateLimit = enforceApiRateLimit(request, "share", 15, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      title?: string;
      markdown?: string;
    }>(request, {});
    const title = (payload.title ?? "README Draft").trim() || "README Draft";
    const markdown = (payload.markdown ?? "").trim();
    if (!markdown) {
      return badRequestResponse("Missing markdown payload.");
    }

    const token = randomBytes(12).toString("hex");
    const convex = getConvexClient();
    await convex.mutation(convexFunctions.publicShares.create, {
      userId: context.user._id,
      token,
      title,
      markdown,
    });

    return NextResponse.json({
      token,
      shareUrl: `/share/${token}`,
      createdAt: Date.now(),
    });
  } catch (error) {
    return handleApiError(error, "Unexpected share creation error");
  }
}
