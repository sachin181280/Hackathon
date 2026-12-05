import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { ApiError } from "@/lib/types";
import { missingEnv } from "./env";
import { HttpError } from "./errors";
import { upstreamMessage } from "./upstream";

export const fail = (status: number, error: string) =>
  NextResponse.json<ApiError>({ error }, { status });

export async function readJson<T>(request: NextRequest): Promise<Partial<T> | null> {
  try {
    return (await request.json()) ?? {};
  } catch {
    return null;
  }
}

/** Demo on request, or automatically while keys are missing. */
export function isDemo(request: NextRequest) {
  const missing = missingEnv();
  if (missing.length > 0) console.warn(`Demo response; missing env: ${missing.join(", ")}`);
  return request.nextUrl.searchParams.get("demo") === "true" || missing.length > 0;
}

export function toErrorResponse(error: unknown, action: string) {
  if (error instanceof HttpError) return fail(error.status, error.message);
  console.error(`${action} failed:`, error);
  return fail(502, `${action} failed. ${upstreamMessage(error)}`);
}
