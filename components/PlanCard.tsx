"use client";

import { labelDate, planStats } from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import MonthCalendar from "./MonthCalendar";

interface Props {
  plan: Plan;
  onAddCalendar: () => void;
}

export default function PlanCard({ plan, onAddCalendar }: Props) {
  const { totalDays, leaveCount } = planStats(plan);

  return (
    <article className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="space-y-1">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold">{totalDays}일 연휴</span>
          <span className="flex items-center gap-1.5">
            {plan.notPreferred && (
              <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-600">
                선호 달 아님
              </span>
            )}
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
              연차 {leaveCount}개
            </span>
          </span>
        </div>
        <p className="text-sm text-gray-600">
          {labelDate(plan.start)} ~ {labelDate(plan.end)}
        </p>
      </div>
      <MonthCalendar plan={plan} />
      <p className="text-sm">{plan.why}</p>
      <button
        type="button"
        onClick={onAddCalendar}
        className="w-full rounded-xl bg-accent py-3 font-bold text-white"
      >
        캘린더에 담기
      </button>
    </article>
  );
}
