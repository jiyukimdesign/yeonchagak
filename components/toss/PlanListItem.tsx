import { ChevronRight } from "lucide-react";
import { fmt, longRange, planStats } from "@/lib/calendar";
import { seasonOf } from "@/lib/season";
import { holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import PlanFormula from "./PlanFormula";

/** 결과 목록의 한 줄: 순위, 일수, 계절 태그, 날짜 범위, 연휴 이름, 계산식. 세 줄 모두 같은 모양이다 */
export default function PlanListItem({ plan, rank, onClick }: { plan: Plan; rank: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border border-yg-line bg-white px-4 py-3.5 text-left">
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="num text-[13px] font-normal text-yg-text-weak">{rank}위</span>
          <span className="num text-[22px] font-bold text-yg-text-strong">{fmt(planStats(plan).totalDays)}일</span>
          <span className="rounded-md bg-yg-surface px-2 py-0.5 text-[12px] font-bold text-yg-text-default">{plan.start.slice(0, 4)} {seasonOf(plan)}</span>
        </span>
        {/* 연도는 태그에 있다. 해를 넘기는 연휴는 끝 날짜의 연도만 남는다 */}
        <span className="mt-1.5 block text-[14px] font-normal text-yg-text-default">{longRange(plan.start, plan.end, " ~ ").replace(/^\d{4}년 /, "")}</span>
        <span className="mt-1.5 block">
          <span className="block truncate text-[12px] leading-[1.5] text-yg-text-weak">{holidayLine(plan, ", ")}</span>
          <PlanFormula plan={plan} withTotal={false} muted className="mt-0.5 text-[12px] leading-[1.5]" />
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-yg-text-disabled" />
    </button>
  );
}
