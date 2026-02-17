import { NextResponse } from "next/server";

import { getConvexClient } from "@/lib/convex-client";
import { convexFunctions } from "@/lib/convex-functions";
import { getAuthenticatedUserContext } from "@/lib/current-user";

export async function GET() {
  const context = await getAuthenticatedUserContext();
  if (!context) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
}
