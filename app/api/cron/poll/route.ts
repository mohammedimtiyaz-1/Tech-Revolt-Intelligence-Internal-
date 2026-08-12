import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedCronRequest } from "@/lib/cron";
import { pollDueSources } from "@/worker/pollSources";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  if (!isAuthorizedCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await pollDueSources({ force: true });
    console.log("[cron] daily ingestion complete:", result);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron] daily ingestion failed:", error);
    return NextResponse.json({ error: "Ingestion failed" }, { status: 500 });
  }
}
