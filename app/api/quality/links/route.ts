import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin, enforceApiRateLimit } from "@/lib/api-security";
import { getAuthenticatedUserContext } from "@/lib/current-user";
import { extractMarkdownLinks } from "@/lib/readme";

type LinkStatus = {
  url: string;
  ok: boolean;
  status: number;
};

async function checkLink(url: string): Promise<LinkStatus> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const head = await fetch(url, {
        method: "HEAD",
        redirect: "follow",
        signal: controller.signal,
      });
      if (head.ok || head.status === 405) {
        return { url, ok: head.ok || head.status === 405, status: head.status };
      }
    } finally {
      clearTimeout(timeout);
    }

    const get = await fetch(url, { method: "GET", redirect: "follow" });
    return { url, ok: get.ok, status: get.status };
  } catch {
    return { url, ok: false, status: 0 };
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rateLimit = enforceApiRateLimit(request, "link-check", 12, 60_000);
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

    const payload = (await request.json().catch(() => ({}))) as { markdown?: string };
    const markdown = typeof payload.markdown === "string" ? payload.markdown : "";
    const links = extractMarkdownLinks(markdown).slice(0, 20);
    const statuses = await Promise.all(links.map((link) => checkLink(link)));

    const broken = statuses.filter((status) => !status.ok);
    return NextResponse.json({
      total: statuses.length,
      brokenCount: broken.length,
      statuses,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unexpected link check error" },
      { status: 500 },
    );
  }
}
