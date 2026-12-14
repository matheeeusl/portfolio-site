import { NextResponse } from "next/server";
import { fieldsOf, handleRecording } from "@/lib/analytics/handleRecording";
import { recordPageView } from "@/lib/analytics/recordPageView";

interface PageViewBody {
  path: string;
  visitId?: string;
  ref: string | null;
  referrer: string | null;
}

function parsePageView(json: unknown): PageViewBody | null {
  const fields = fieldsOf(json);
  if (fields === null) return null;

  const { path, visitId, ref, referrer } = fields;
  if (typeof path !== "string") return null;
  if (visitId !== undefined && typeof visitId !== "string") return null;
  if (!isOptionalString(ref) || !isOptionalString(referrer)) return null;

  return { path, visitId, ref: ref ?? null, referrer: referrer ?? null };
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value === undefined || value === null || typeof value === "string";
}

/** Records a Page View. */
export function POST(request: Request) {
  return handleRecording(request, {
    what: "Page View",
    parse: parsePageView,
    record: (body, context) => recordPageView({ ...body, ...context }),
    respond: (result) => {
      switch (result.kind) {
        case "recorded":
          return NextResponse.json({ visitId: result.visitId }, { status: 201 });
        case "rejected":
          return NextResponse.json({ error: result.reason }, { status: 400 });
        case "bot":
        case "capped":
          return new NextResponse(null, { status: 204 });
      }
    },
  });
}
