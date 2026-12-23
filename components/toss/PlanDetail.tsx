"use client";

import { ChevronLeft } from "lucide-react";
import type { Plan } from "@/lib/types";
import TossSwipe from "./TossSwipe";
import { Card } from "./TossResult";
import { PRIMARY, SECONDARY } from "./theme";
import { CAN_INVITE, IS_TOSS } from "@/lib/toss";
import { resetScroll } from "@/lib/scroll";
import { useTossBack } from "@/lib/useTossBack";
import { useLayoutEffect } from "react";

interface Props {
  plans: Plan[];
  /** 지금 보는 카드(0부터). 처음엔 목록에서 누른 카드 */
  index: number;
  /** 스와이프나 점으로 카드가 바뀔 때 */
  onIndexChange: (index: number) => void;
  /** 위 오른쪽 글씨를 만든다: "1위 / 3개", "2번째 / 10번" */
  position: (index: number, total: number) => string;
  addLabel: string;
  basicLeave: boolean;
  /** 목록으로 돌아간다. 카드가 하나뿐이면 목록이 없어서 안 쓴다 */
  onBack: () => void;
  onAdd: (plan: Plan) => void;
  onInvite: () => void;
}

/** 목록 → 상세의 상세 화면. 좌우로 넘기거나 아래 점·버튼으로 다른 카드를 본다. 순위 목록과 골고루 쉬기가 함께 쓴다 */
export default function PlanDetail({ plans, index, onIndexChange, position, addLabel, basicLeave, onBack, onAdd, onInvite }: Props) {
  const total = plans.length;
  // 토스 ‹ 는 목록으로. 카드가 하나뿐이면 목록이 없어서 기본 동작(이전 화면)에 맡긴다
  useTossBack(total > 1, onBack);
  // 목록에서 들어오면 항상 맨 위(헤드라인)부터 보인다
  useLayoutEffect(resetScroll, []);
  return (
    <>
      <div className="flex h-10 items-center justify-between">
        {total > 1 && !IS_TOSS ? (
          <button type="button" onClick={onBack} className="-ml-1 flex items-center text-[15px] font-bold text-[#4E5968]">
            <ChevronLeft aria-hidden className="size-5" />
            목록
          </button>
        ) : (
          <span />
        )}
        <span className="num text-sm font-bold text-[#8B95A1]">{position(index, total)}</span>
      </div>
      <TossSwipe
        plans={plans}
        initialIndex={index}
        onIndexChange={onIndexChange}
        renderCard={(plan, play, i) => <Card plan={plan} play={play} index={i} total={total} label="" basicLeave={basicLeave} />}
      />
      <div className={`grid gap-2 ${CAN_INVITE ? "grid-cols-2" : "grid-cols-1"}`}>
        {CAN_INVITE && (
          <button type="button" className={SECONDARY} onClick={onInvite}>
            친구랑 맞추기
          </button>
        )}
        <button type="button" className={PRIMARY} onClick={() => onAdd(plans[index])}>
          {addLabel}
        </button>
      </div>
    </>
  );
}
