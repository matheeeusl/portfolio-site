import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/analytics/recordPageView";
import type { PageViewResult } from "@/lib/analytics/recordPageView";

interface PageViewBody {
  path: string;
  visitId?: string;
  ref: string | null;
  referrer: string | null;
}

/**
 * Whether the request comes from one of the site's own pages: the browser's
 * Sec-Fetch-Site says so, or, in browsers without it, the Origin matches.
 */
function isFromOwnPage(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite !== null) return fetchSite === "same-origin";
  return request.headers.get("origin") === new URL(request.url).origin;
}

/** Bodies larger than this are refused before parsing. */
const maxBodyBytes = 1024;

/** The body as a Page View, or null when it isn't one. */
function parseBody(text: string): PageViewBody | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;

  const { path, visitId, ref, referrer } = value as Record<string, unknown>;
  if (typeof path !== "string") return null;
  if (visitId !== undefined && typeof visitId !== "string") return null;
  if (!isOptionalString(ref) || !isOptionalString(referrer)) return null;

  return { path, visitId, ref: ref ?? null, referrer: referrer ?? null };
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value === undefined || value === null || typeof value === "string";
}

/** Records a Page View: translates HTTP to the recording module and back. */
export async function POST(request: Request) {
  // Only production records: not `pnpm dev`, tests or preview deployments.
  if (process.env.VERCEL_ENV !== "production") return new NextResponse(null, { status: 204 });

  if (!isFromOwnPage(request)) return new NextResponse(null, { status: 403 });

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maxBodyBytes) return new NextResponse(null, { status: 413 });
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBodyBytes) {
    return new NextResponse(null, { status: 413 });
  }

  const body = parseBody(text);
  if (body === null) return NextResponse.json({ error: "invalid-body" }, { status: 400 });

  let result: PageViewResult;
  try {
    result = await recordPageView({
      path: body.path,
      visitId: body.visitId,
      ref: body.ref,
      referrer: body.referrer,
      userAgent: request.headers.get("user-agent"),
      now: new Date(),
    });
  } catch (error) {
    console.error("Recording a Page View failed", error);
    return new NextResponse(null, { status: 503 });
  }

  switch (result.kind) {
    case "recorded":
      return NextResponse.json({ visitId: result.visitId }, { status: 201 });
    case "rejected":
      return NextResponse.json({ error: result.reason }, { status: 400 });
    case "bot":
    case "capped":
      return new NextResponse(null, { status: 204 });
  }
}
