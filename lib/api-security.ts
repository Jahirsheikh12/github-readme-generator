import "server-only";

import type { NextRequest } from "next/server";

import { applyRateLimit } from "@/lib/rate-limit";

export function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function enforceApiRateLimit(
  request: NextRequest,
  scope: string,
  limit: number,
  windowMs: number,
) {
  const ip = getClientIp(request);
  const key = `${scope}:${ip}`;
  return applyRateLimit(key, limit, windowMs);
}

export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return;
  }

  const allowedOrigin = process.env.NEXTAUTH_URL ?? request.nextUrl.origin;
  if (origin !== allowedOrigin) {
    throw new Error("Invalid request origin");
  }
}
