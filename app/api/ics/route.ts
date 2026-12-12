import { type NextRequest } from "next/server";
import { buildIcs } from "@/lib/ics";
import { parseIcsPlans, parseIcsQuery } from "@/lib/icsRequest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 일정 파일(.ics)을 실제 주소로 내려 준다. 저장하는 것은 없다.
 * 기본은 inline이라 아이폰·맥 사파리가 "캘린더에 추가" 창을 띄우고,
 * download=1이면 첨부 파일로 내려받는다.
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const plans = params.has("plan") ? parseIcsPlans(params) : [parseIcsQuery(params)];
  if (!plans || plans.some((p) => p === null)) return new Response("요청 형식이 올바르지 않아요", { status: 400 });
  const list = plans as NonNullable<(typeof plans)[number]>[];

  const download = params.get("download") === "1";
  return new Response(buildIcs(list), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="yeonchagak-${list[0].start}${list.length > 1 ? "-all" : ""}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
