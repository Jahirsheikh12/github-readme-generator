import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";

export async function GET(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const context = await getAuthenticatedUserContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const convex = getConvexClient();
    const shares = await convex.query(convexFunctions.publicShares.listByUserId, {
      userId: context.user._id,
      limit: 20,
    });
    return NextResponse.json({ shares });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected share fetch error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const rateLimit = enforceApiRateLimit(request, "share", 15, 60_000);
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
      title?: string;
      markdown?: string;
    };
    const title = (payload.title ?? "README Draft").trim() || "README Draft";
    const markdown = (payload.markdown ?? "").trim();
    if (!markdown) {
      return NextResponse.json({ error: "Missing markdown payload." }, { status: 400 });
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
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected share creation error" },
      { status: 500 },
    );
  }
}
