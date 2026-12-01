"use client";

import type { CSSProperties } from "react";
import { labelDate, planStats } from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import MonthCalendar from "./MonthCalendar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  plan: Plan;
  /** 결과가 나올 때 차례로 올라오게 하는 순번 */
  index?: number;
  onAddCalendar: () => void;
}

/** 덤으로 쉬는 날 = 총 연휴 일수 − 쓴 연차 수. 공휴일과 주말이 공짜로 붙여 준 날 */
export function bonusDays(plan: Pick<Plan, "start" | "end" | "leaveDates">): number {
  const { totalDays, leaveCount } = planStats(plan);
  return totalDays - leaveCount;
}

export function BonusBadge({ days }: { days: number }) {
  return (
    <Badge
      aria-label={`공휴일과 주말로 덤으로 쉬는 날 ${days}일`}
      className="tile tile-pink h-auto !text-ink px-3 py-1 text-[12px] font-black tracking-wider"
    >
      <span>
        <span className="num">+{days}</span>일 덤
      </span>
    </Badge>
  );
}

export default function PlanCard({ plan, index = 0, onAddCalendar }: Props) {
  const { totalDays, leaveCount } = planStats(plan);

  return (
    <div className="reveal space-y-3" style={{ "--d": `${index * 80}ms` } as CSSProperties}>
      <article className="space-y-5 rounded-panel bg-board p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="num text-xs text-white/60">
              {labelDate(plan.start)} ~ {labelDate(plan.end)}
            </p>
            <p className="flex items-baseline gap-1">
              <span className="num text-[40px] font-black leading-none">{totalDays}</span>
              <span className="text-lg font-bold">일 연휴</span>
            </p>
          </div>
          <span className="flex flex-col items-end gap-1.5">
            <BonusBadge days={bonusDays(plan)} />
            {plan.notPreferred && (
              <Badge className="h-auto bg-white/15 px-2 py-1 text-[11px] font-bold text-white">선호 달 아님</Badge>
            )}
          </span>
        </div>
        <MonthCalendar plan={plan} />
        <div className="flex items-center gap-4 rounded-control bg-board-deep px-4 py-3">
          <span className="num text-3xl font-black text-pink">{String(leaveCount).padStart(2, "0")}</span>
          <p className="text-sm leading-snug text-white/90">
            <span className="font-bold">연차 블록 {leaveCount}개</span>
            <br />
            {plan.why}
          </p>
        </div>
      </article>
      <Button type="button" variant="accent" size="cta" onClick={onAddCalendar} className="w-full">
        캘린더에 담기
      </Button>
    </div>
  );
}
