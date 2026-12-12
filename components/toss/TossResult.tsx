"use client";

import { useState } from "react";
import { fmt, longRange, planBreakdown, planStats } from "@/lib/calendar";
import { efficiencyLine, holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import TossCalendar from "./TossCalendar";
import TossSwipe from "./TossSwipe";
import { PRIMARY, SECONDARY, SUB, TITLE } from "./theme";

interface Props {
  plans: Plan[];
  onCardViewed?: (index: number) => void;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onBack: () => void;
}

function Card({ plan, play, index, total }: { plan: Plan; play: boolean; index: number; total: number }) {
  const { totalDays, leaveCount } = planStats(plan);
  const b = planBreakdown(plan);
  const leaveRows = b.leaveByYear.length > 0 ? b.leaveByYear.map((r) => ({ label: `${r.year}년 연차`, n: r.n, blue: true })) : [{ label: "연차", n: b.leave, blue: true }];
  const rows: { label: string; n: number; blue?: boolean }[] = [
    ...leaveRows,
    { label: "반차", n: b.half, blue: true },
    { label: "공휴일", n: b.holiday },
    { label: "주말", n: b.weekend },
  ].filter((r) => r.n > 0);
  const efficiency = efficiencyLine(plan);
  return (
    <>
      <p className="num mb-2 text-sm font-bold text-[#8B95A1]">
        추천순 · {index + 1}/{total}
      </p>
      <h1 className={TITLE}>
        연차 {fmt(leaveCount)}개로{"\n"}
        <span className="text-[#3B6CF6]">{fmt(totalDays)}일</span> 쭉 쉴 수 있어요
      </h1>
      <p className={`${SUB} mt-2`}>
        {longRange(plan.start, plan.end)} · {holidayLine(plan)}
      </p>
      <div className="mt-3">
        {/* 카드가 처음 보일 때 한 번만 재생한다. 다시 넘겨 와도 끝난 모습 그대로 둔다 */}
        <TossCalendar plan={plan} play={play} />
      </div>
      <div className="-mx-6 my-4 h-3 bg-[#F2F4F6]" />
      <p className="num text-[15px] font-bold leading-relaxed">
        {rows.map((r, i) => (
          <span key={r.label}>
            {i > 0 && " + "}
            <span className={r.blue ? "text-[#3B6CF6]" : ""}>
              {r.label} {fmt(r.n)}
            </span>
          </span>
        ))}
        {" = "}총 {fmt(b.total)}일
      </p>
      {efficiency && <p className="mt-3 border-t border-[#E5E8EB] pt-3 text-[15px] font-bold">{efficiency}</p>}
    </>
  );
}

/** 결과: 조합 카드를 좌우로 넘긴다 */
export default function TossResult({ plans, onCardViewed, onAddCalendar, onInvite, onBack }: Props) {
  const [index, setIndex] = useState(0);

  return (
    <>
      {plans.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center gap-4 text-center">
          <p className="text-lg font-bold">조건에 맞는 연휴가 없어요</p>
          <button type="button" className={SECONDARY} onClick={onBack}>
            조건 바꾸기
          </button>
        </div>
      ) : (
        <>
          <TossSwipe
            plans={plans}
            renderCard={(plan, play, i) => <Card plan={plan} play={play} index={i} total={plans.length} />}
            // Amplitude: 카드가 바뀔 때마다(처음 보이는 카드 포함) 보낸다
            onIndexChange={(i) => {
              setIndex(i);
              onCardViewed?.(i);
            }}
          />
          <div className="space-y-2">
            <button type="button" className={PRIMARY} onClick={() => onAddCalendar(plans[index] ?? plans[0])}>
              캘린더에 담기
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={SECONDARY} onClick={onInvite}>
                친구랑 맞추기
              </button>
              <button type="button" className={SECONDARY} onClick={onBack}>
                조건 바꾸기
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
