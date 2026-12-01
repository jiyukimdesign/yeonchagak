"use client";

import { useRef, useState } from "react";
import { labelDate, planStats } from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import MonthCalendar from "@/components/MonthCalendar";
import { LineClearBadge } from "@/components/PlanCard";
import { Button } from "@/components/ui/button";

interface Props {
  plans: Plan[];
  note: string | null;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onBack: () => void;
}

/** 결과 한 화면: 조합 카드를 한 장씩 좌우로 넘긴다. 스크롤 없이 버튼이 항상 보인다 */
export default function ResultPager({ plans, note, onAddCalendar, onInvite, onBack }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const top = plans[0] ? planStats(plans[0]) : null;

  const go = (i: number) => {
    const el = ref.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  if (!top) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-4 text-center">
        <p className="font-bold">조건에 맞는 연휴가 없어요</p>
        <Button type="button" variant="line" size="cta" onClick={onBack}>
          조건 바꾸기
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-[24px] font-black leading-tight tracking-tight">
          연차 <span className="num text-brand">{top.leaveCount}개</span>로{" "}
          <span className="num text-brand">{top.totalDays}일</span> 쉬어요
        </h1>
        {note && <p className="text-xs text-gray-600">{note}</p>}
      </div>

      <div
        ref={ref}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="-mx-4 flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {plans.map((plan, i) => {
          const s = planStats(plan);
          return (
            <article
              key={plan.id}
              aria-label={`조합 ${i + 1}`}
              className="mr-3 flex w-full shrink-0 snap-center flex-col gap-3 overflow-hidden rounded-panel bg-board p-4 text-white last:mr-0"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="num text-xs text-white/60">
                    {labelDate(plan.start)} ~ {labelDate(plan.end)}
                  </p>
                  <p className="flex items-baseline gap-1">
                    <span className="num text-[32px] font-black leading-none">{s.totalDays}</span>
                    <span className="text-base font-bold">일 연휴</span>
                  </p>
                </div>
                <LineClearBadge />
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                <MonthCalendar plan={plan} compact />
              </div>
              <div className="flex items-center gap-3 rounded-control bg-board-deep px-3 py-2.5">
                <span className="num text-2xl font-black text-pink">{String(s.leaveCount).padStart(2, "0")}</span>
                <p className="text-xs leading-snug text-white/90">
                  <span className="font-bold">연차 블록 {s.leaveCount}개</span>
                  <br />
                  {plan.why}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="조합 선택">
        {plans.map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`조합 ${i + 1}`}
            onClick={() => go(i)}
            className={`h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-board" : "w-2.5 bg-gray-300"}`}
          />
        ))}
      </div>

      <div className="space-y-2.5">
        <Button type="button" variant="accent" size="cta" className="w-full" onClick={() => onAddCalendar(plans[index] ?? plans[0])}>
          캘린더에 담기
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="line" size="board" onClick={onInvite}>
            친구랑 맞춰보기
          </Button>
          <Button type="button" variant="line" size="board" onClick={onBack}>
            조건 바꾸기
          </Button>
        </div>
      </div>
    </>
  );
}
