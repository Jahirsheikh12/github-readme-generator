import "server-only";

import { NextResponse } from "next/server";

import { ApiSecurityError } from "@/lib/api-security";
import { GithubApiError } from "@/lib/github";

export function parseErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function errorResponse(
  message: string,
  status: number,
  headers?: HeadersInit,
) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers,
    },
  );
}

export function badRequestResponse(message: string) {
  return errorResponse(message, 400);
}

export function unauthorizedResponse() {
  return errorResponse("Unauthorized", 401);
}

export function rateLimitResponse(retryAfterMs: number) {
  return errorResponse("Rate limit exceeded", 429, {
    "Retry-After": String(Math.ceil(retryAfterMs / 1000)),
  });
}

export function internalErrorResponse(error: unknown, fallback: string) {
  return errorResponse(parseErrorMessage(error, fallback), 500);
}

export function handleApiError(error: unknown, fallback: string) {
  if (error instanceof ApiSecurityError) {
    return errorResponse(error.message, error.status);
  }
  return internalErrorResponse(error, fallback);
}

export function handleGithubApiError(
  error: unknown,
  prefix: string,
  fallback: string,
) {
  if (error instanceof GithubApiError) {
    return errorResponse(`${prefix}: ${error.message}`, error.status);
  }
  return handleApiError(error, fallback);
}

export async function parseJsonBody<T>(request: Request, fallback: T): Promise<T> {
  return (await request.json().catch(() => fallback)) as T;
}
