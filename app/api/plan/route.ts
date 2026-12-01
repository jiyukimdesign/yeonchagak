import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/ai";
import { parsePlanRequest } from "@/lib/api";
import { buildPlanResponse } from "@/lib/planService";
import { allowRequest } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const input = parsePlanRequest(body);
  if (!input) {
    return NextResponse.json({ error: "요청 형식이 올바르지 않아요" }, { status: 400 });
  }

  // 한도를 넘기면 AI를 쓰지 않고 칩만으로 계산한다
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const client = allowRequest(ip) ? createClient() : null;

  return NextResponse.json(await buildPlanResponse(input, client));
}
