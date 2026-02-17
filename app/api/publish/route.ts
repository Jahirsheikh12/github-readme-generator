import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { decryptAccessToken } from "@/lib/crypto";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { GithubApiError, publishReadmeSync } from "@/lib/github";
import type { SyncTarget } from "@/lib/types";

export async function POST(request: NextRequest) {
  let context: Awaited<ReturnType<typeof getAuthenticatedUserContext>> = null;

  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "publish", 10, 60_000);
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

    context = await getAuthenticatedUserContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await request.json().catch(() => ({}))) as {
      markdown?: string;
      target?: SyncTarget;
    };

    const markdownFromPayload =
      typeof payload.markdown === "string" ? payload.markdown.trim() : "";

    const convex = getConvexClient();
    const profile = await convex.query(convexFunctions.profiles.getByUserId, {
      userId: context.user._id,
    });

    const markdown = markdownFromPayload || (profile?.lastGeneratedMd as string | undefined);

    if (!markdown) {
      return NextResponse.json(
        { error: "No README content to publish. Generate first." },
        { status: 400 },
      );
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
      await convex.mutation(convexFunctions.publishLogs.create, {
        userId: context.user._id,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown publish error",
        mode: "direct",
      });
    }

    if (error instanceof GithubApiError) {
      return NextResponse.json(
        { error: `GitHub publish failed: ${error.message}` },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected publish error",
      },
      { status: 500 },
    );
  }
}
