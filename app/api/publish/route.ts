import { NextRequest, NextResponse } from "next/server";

import {
  badRequestResponse,
  handleGithubApiError,
  parseErrorMessage,
  parseJsonBody,
  rateLimitResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { publishReadmeSync } from "@/lib/github";
import type { SyncTarget } from "@/lib/types";

export async function POST(request: NextRequest) {
  let context: Awaited<ReturnType<typeof getAuthenticatedUserContext>> = null;

  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "publish", 10, 60_000);
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterMs);
    }

    context = await getAuthenticatedUserContext();
    if (!context) {
      return unauthorizedResponse();
    }

    const payload = await parseJsonBody<{
      markdown?: string;
      target?: SyncTarget;
    }>(request, {});

    const markdownFromPayload =
      typeof payload.markdown === "string" ? payload.markdown.trim() : "";

    const convex = getConvexClient();
    const profile = await convex.query(convexFunctions.profiles.getByUserId, {
      userId: context.user._id,
    });

    const markdown = markdownFromPayload || (profile?.lastGeneratedMd as string | undefined);

    if (!markdown) {
      return badRequestResponse("No README content to publish. Generate first.");
    }

    const token = decryptAccessToken(context.user.accessTokenEnc as string);
    const username = context.user.username as string;

    const result = await publishReadmeSync(token, username, markdown, payload.target);

    await convex.mutation(convexFunctions.publishLogs.create, {
      userId: context.user._id,
      status: "success",
      commitSha: result.commitSha,
      commitUrl: result.commitUrl,
      repository: result.repository.fullName,
      targetPath: result.targetPath,
      mode: result.mode,
    });

    return NextResponse.json({
      repository: result.repository,
      commitSha: result.commitSha,
      commitUrl: result.commitUrl,
      readmeUrl: result.readmeUrl,
      mode: result.mode,
      targetPath: result.targetPath,
      pullRequestUrl: result.pullRequestUrl,
      pullRequestNumber: result.pullRequestNumber,
      publishedAt: Date.now(),
    });
  } catch (error) {
    if (context?.user) {
      const convex = getConvexClient();
      await convex
        .mutation(convexFunctions.publishLogs.create, {
          userId: context.user._id,
          status: "failed",
          error: parseErrorMessage(error, "Unknown publish error"),
          mode: "direct",
        })
        .catch(() => undefined);
    }

    return handleGithubApiError(error, "GitHub publish failed", "Unexpected publish error");
  }
}
