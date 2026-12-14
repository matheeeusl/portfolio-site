import { NextResponse } from "next/server";

/** Bodies larger than this are refused before parsing. */
const maxBodyBytes = 1024;

/**
 * Whether the request comes from one of the site's own pages: the browser's
 * Sec-Fetch-Site says so, or, in browsers without it, the Origin matches.
 */
function isFromOwnPage(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite !== null) return fetchSite === "same-origin";
  return request.headers.get("origin") === new URL(request.url).origin;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export interface Recording<Body, Result> {
  /** What is being recorded, for the error log. */
  what: string;
  /** The JSON body as this recording's input, or null when it isn't one. */
  parse: (json: unknown) => Body | null;
  record: (body: Body, context: { userAgent: string | null; now: Date }) => Promise<Result>;
  respond: (result: Result) => Response;
}

/**
 * The HTTP side every analytics endpoint shares. It records nothing outside
 * production, refuses other sites (403) and bodies over 1 KB (413), answers
 * 400 to a malformed body, and 503 instead of crashing when recording fails.
 */
export async function handleRecording<Body, Result>(
  request: Request,
  recording: Recording<Body, Result>,
): Promise<Response> {
  // Only production records: not `pnpm dev`, tests or preview deployments.
  if (process.env.VERCEL_ENV !== "production") return new NextResponse(null, { status: 204 });

  if (!isFromOwnPage(request)) return new NextResponse(null, { status: 403 });

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maxBodyBytes) return new NextResponse(null, { status: 413 });
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBodyBytes) {
    return new NextResponse(null, { status: 413 });
  }

  const body = recording.parse(parseJson(text));
  if (body === null) return NextResponse.json({ error: "invalid-body" }, { status: 400 });

  let result: Result;
  try {
    result = await recording.record(body, {
      userAgent: request.headers.get("user-agent"),
      now: new Date(),
    });
  } catch (error) {
    console.error(`Recording a ${recording.what} failed`, error);
    return new NextResponse(null, { status: 503 });
  }
  return recording.respond(result);
}

/** The JSON value's fields, or null when it isn't an object. */
export function fieldsOf(json: unknown): Record<string, unknown> | null {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return null;
  return Object.fromEntries(Object.entries(json));
}
