import { NextResponse } from "next/server";
import { fieldsOf, handleRecording } from "@/lib/analytics/handleRecording";
import { recordClick } from "@/lib/analytics/recordClick";

interface ClickBody {
  visitId: string;
  target: string;
}

function parseClick(json: unknown): ClickBody | null {
  const fields = fieldsOf(json);
  if (fields === null) return null;

  const { visitId, target } = fields;
  if (typeof visitId !== "string" || typeof target !== "string") return null;
  return { visitId, target };
}

/** Records a Click. The client ignores the answer, except an unknown Visit. */
export function POST(request: Request) {
  return handleRecording(request, {
    what: "Click",
    parse: parseClick,
    record: (body, context) => recordClick({ ...body, ...context }),
    respond: (result) =>
      result.kind === "rejected"
        ? NextResponse.json({ error: result.reason }, { status: 400 })
        : new NextResponse(null, { status: 204 }),
  });
}
