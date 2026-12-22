"use client";

import { ChevronLeft } from "lucide-react";
import type { Plan } from "@/lib/types";
import { Card } from "./TossResult";
import { PRIMARY, SECONDARY } from "./theme";

interface Props {
  plan: Plan;
  /** 0부터 */
  index: number;
  total: number;
  /** 위 오른쪽 글씨: "1위 / 3개", "2번째 / 10번" */
  position: string;
  nextLabel: string;
  addLabel: string;
  basicLeave: boolean;
  /** 목록으로 돌아간다. 상세가 하나뿐이면 목록이 없어서 안 쓴다 */
  onBack: () => void;
  onNext: () => void;
  onAdd: () => void;
}

/** 목록 → 상세의 상세 화면. 최대한 길게 계열 결과와 골고루 쉬기(1년 요약)가 함께 쓴다 */
export default function PlanDetail({ plan, index, total, position, nextLabel, addLabel, basicLeave, onBack, onNext, onAdd }: Props) {
  const last = index === total - 1;
  return (
    <>
      <div className="flex h-10 items-center justify-between">
        {total > 1 ? (
          <button type="button" onClick={onBack} className="-ml-1 flex items-center text-[15px] font-bold text-[#4E5968]">
            <ChevronLeft aria-hidden className="size-5" />
            목록
          </button>
        ) : (
          <span />
        )}
        <span className="num text-sm font-bold text-[#8B95A1]">{position}</span>
      </div>
      <div className="-mx-6 min-h-0 flex-1 overflow-y-auto px-6 pt-2 [scrollbar-width:none]">
        {/* key: 넘길 때마다 달력 애니메이션을 다시 보여 준다 */}
        <Card key={plan.id} plan={plan} play index={index} total={total} label="" basicLeave={basicLeave} />
      </div>
      <div className="pt-3">
        <div className={total > 1 ? "grid grid-cols-2 gap-2" : ""}>
          {total > 1 && (
            <button type="button" className={SECONDARY} onClick={last ? onBack : onNext}>
              {last ? "목록으로" : nextLabel}
            </button>
          )}
          <button type="button" className={PRIMARY} onClick={onAdd}>
            {addLabel}
          </button>
        </div>
      </div>
    </>
  );
}
