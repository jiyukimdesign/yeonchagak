"use client";

import type { CSSProperties } from "react";
import { labelDate, planStats } from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import MonthCalendar from "./MonthCalendar";

interface Props {
  plan: Plan;
  /** 결과가 나올 때 차례로 올라오게 하는 순번 */
  index?: number;
  onAddCalendar: () => void;
}

export default function PlanCard({ plan, index = 0, onAddCalendar }: Props) {
  const { totalDays, leaveCount } = planStats(plan);

  return (
    <article
      className="reveal space-y-5 rounded-panel border border-line bg-white p-5"
      style={{ "--d": `${index * 80}ms` } as CSSProperties}
    >
      <div className="space-y-2">
        <div className="flex items-end justify-between gap-3">
          <p className="flex items-baseline gap-1">
            <span className="num text-[44px] font-bold leading-none">{totalDays}</span>
            <span className="text-lg font-bold">일 연휴</span>
          </p>
          <span className="flex items-center gap-1.5 pb-1">
            {plan.notPreferred && (
              <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-600">
                선호 달 아님
              </span>
            )}
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
              연차 <span className="num">{leaveCount}</span>개
            </span>
          </span>
        </div>
        <p className="num text-sm text-gray-600">
          {labelDate(plan.start)} ~ {labelDate(plan.end)}
        </p>
      </div>
      <MonthCalendar plan={plan} />
      <p className="border-t border-line pt-4 text-sm">{plan.why}</p>
      <button type="button" onClick={onAddCalendar} className="btn-accent w-full">
        캘린더에 담기
      </button>
    </article>
  );
}
