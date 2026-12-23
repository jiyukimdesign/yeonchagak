import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/ai";
import { parsePlanRequest } from "@/lib/api";
import { buildPlanResponse } from "@/lib/planService";
import { allowRequest } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 토스 미니앱(앱인토스) 번들이 이 주소를 부른다. 이 origin만 CORS를 허용하고, 같은 origin 요청에는 영향이 없다
const ALLOWED_ORIGINS = new Set([
  "https://yeonchagak.apps.tossmini.com",
  "https://yeonchagak.private-apps.tossmini.com",
]);

function corsHeaders(request: NextRequest): Record<string, string> {
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin && ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function OPTIONS(request: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const input = parsePlanRequest(body);
  if (!input) {
    return NextResponse.json({ error: "요청 형식이 올바르지 않아요" }, { status: 400, headers: corsHeaders(request) });
  }

  // 한도를 넘기면 AI를 쓰지 않고 칩만으로 계산한다
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const client = allowRequest(ip) ? createClient() : null;

  return NextResponse.json(await buildPlanResponse(input, client), { headers: corsHeaders(request) });
}
