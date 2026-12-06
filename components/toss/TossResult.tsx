"use client";

import { useEffect, useRef, useState } from "react";
import { fmt, longDate, planBreakdown, planStats } from "@/lib/calendar";
import { efficiencyLine, holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import TossCalendar from "./TossCalendar";
import { PRIMARY, SECONDARY, SUB, TITLE } from "./theme";

interface Props {
  plans: Plan[];
  onCardViewed?: (index: number) => void;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onBack: () => void;
}

function Card({ plan, play }: { plan: Plan; play: boolean }) {
  const { totalDays, leaveCount } = planStats(plan);
  const b = planBreakdown(plan);
  const rows = [
    { label: "내 연차", n: b.leave, blue: true },
    { label: "반차", n: b.half, blue: true },
    { label: "공휴일", n: b.holiday },
    { label: "주말", n: b.weekend },
  ].filter((r) => r.n > 0);
  const efficiency = efficiencyLine(plan);
  return (
    <>
      <h1 className={TITLE}>
        연차 {fmt(leaveCount)}개로{"\n"}
        <span className="text-[#3B6CF6]">{fmt(totalDays)}일</span> 쭉 쉴 수 있어요
      </h1>
      <p className={`${SUB} mt-2`}>
        {longDate(plan.start)} – {longDate(plan.end)} · {holidayLine(plan)}
      </p>
      <div className="mt-3">
        {/* 카드가 처음 보일 때 한 번만 재생한다. 다시 넘겨 와도 끝난 모습 그대로 둔다 */}
        <TossCalendar plan={plan} play={play} />
      </div>
      <div className="-mx-6 my-4 h-3 bg-[#F2F4F6]" />
      <h2 className="mb-3 text-[17px] font-bold">이렇게 {fmt(b.total)}일이 됐어요</h2>
      <dl className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between text-[15px]">
            <dt className="text-[#4E5968]">{r.label}</dt>
            <dd className={`num font-bold ${r.blue ? "text-[#3B6CF6]" : ""}`}>{fmt(r.n)}일</dd>
          </div>
        ))}
      </dl>
      {efficiency && <p className="mt-3 border-t border-[#E5E8EB] pt-3 text-[15px] font-bold">{efficiency}</p>}
    </>
  );
}

/** 결과: 조합 카드를 좌우로 넘긴다 */
export default function TossResult({ plans, onCardViewed, onAddCalendar, onInvite, onBack }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // 한 번 보인 카드. 여기 든 카드는 애니메이션을 다시 시작하지 않는다
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set(plans[0] ? [plans[0].id] : []));
  // Amplitude: 카드가 바뀔 때마다(처음 보이는 카드 포함) 보낸다
  useEffect(() => {
    if (plans.length > 0) onCardViewed?.(index);
    // 카드가 바뀔 때만 보내면 되므로 콜백은 의존성에서 뺀다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  const show = (i: number) => {
    setIndex(i);
    const id = plans[i]?.id;
    if (id) setSeen((s) => (s.has(id) ? s : new Set(s).add(id)));
  };

  // 손가락·트랙패드는 브라우저가 넘겨 주지만 마우스로 끄는 것은 직접 처리해야 한다
  const drag = useRef<{ x: number; left: number } | null>(null);
  const endDrag = (x: number) => {
    const el = ref.current;
    const start = drag.current;
    if (!el || !start) return;
    drag.current = null;
    const moved = x - start.x;
    const from = Math.round(start.left / el.clientWidth);
    const next = Math.abs(moved) > 50 ? from - Math.sign(moved) : from;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    // 부드럽게 도착한 뒤에 스냅을 되살린다
    setTimeout(() => (el.style.scrollSnapType = ""), 400);
  };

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
          <div
            ref={ref}
            onPointerDown={(e) => {
              if (e.pointerType !== "mouse") return;
              drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
              e.currentTarget.style.scrollSnapType = "none";
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
            }}
            onPointerUp={(e) => endDrag(e.clientX)}
            onPointerCancel={(e) => endDrag(e.clientX)}
            onScroll={(e) => show(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="-mx-6 flex min-h-0 flex-1 cursor-grab select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
          >
            {plans.map((plan, i) => (
              <article
                key={plan.id}
                aria-label={`조합 ${i + 1}`}
                className="w-full shrink-0 snap-center overflow-y-auto overscroll-y-contain px-6 pb-3 pt-4 [scrollbar-width:none]"
              >
                <Card plan={plan} play={seen.has(plan.id)} />
              </article>
            ))}
          </div>
          <div className="flex justify-center gap-1.5 py-3">
            {plans.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`조합 ${i + 1}`}
                onClick={() => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" })}
                className={`h-1.5 rounded-full ${i === index ? "w-5 bg-[#3B6CF6]" : "w-1.5 bg-[#D1D6DB]"}`}
              />
            ))}
          </div>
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
