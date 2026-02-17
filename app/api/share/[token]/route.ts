import { NextResponse } from "next/server";

import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!token) {
    return NextResponse.json({ error: "Missing share token" }, { status: 400 });
  }

  const convex = getConvexClient();
  const share = await convex.query(convexFunctions.publicShares.getByToken, { token });
  if (!share) {
    return NextResponse.json({ error: "Share not found" }, { status: 404 });
  }

  return NextResponse.json({
    token: share.token,
    title: share.title,
    markdown: share.markdown,
    createdAt: share.createdAt,
  });
}
