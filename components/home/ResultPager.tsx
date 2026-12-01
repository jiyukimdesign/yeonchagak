"use client";

import { useRef, useState } from "react";
import { longDate, planBreakdown, planStats } from "@/lib/calendar";
import type { HeadlinePart } from "@/lib/headline";
import { defaultWhy, efficiencyLine, holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import MonthCalendar from "@/components/MonthCalendar";
import { Button } from "@/components/ui/button";

interface Props {
  plans: Plan[];
  headline: HeadlinePart[];
  note: string | null;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onBack: () => void;
  /** true면 카드를 세로로 쌓아 스크롤로 내려 본다(자주 쉬기). 아니면 한 장씩 좌우로 넘긴다 */
  list?: boolean;
}

const CHIP = "num inline-flex items-center rounded-[8px] px-2 py-1 text-xs font-black text-ink";

/** 하단 박스: 연차 8일 + 공휴일 4일 + 주말 5일 = 17일 쉼. 칩 색은 달력 블록 색과 같다 */
function Breakdown({ plan }: { plan: Plan }) {
  const b = planBreakdown(plan);
  const parts = [
    { label: "연차", n: b.leave, className: "bg-pink-soft" },
    { label: "공휴일", n: b.holiday, className: "bg-white" },
    { label: "주말", n: b.weekend, className: "bg-white" },
  ].filter((p) => p.n > 0);
  // AI가 쓴 이유가 있으면 그것을, 없으면 효율을 문장으로 쓴다
  const sentence = plan.why && plan.why !== defaultWhy(plan) ? plan.why : efficiencyLine(plan);
  return (
    <div className="space-y-2 rounded-control bg-board-deep px-3 py-3">
      <p className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-white/90">
        {parts.map((p, i) => (
          <span key={p.label} className="inline-flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>+</span>}
            <span className={`${CHIP} ${p.className}`}>
              {p.label} {p.n}일
            </span>
          </span>
        ))}
        <span aria-hidden>=</span>
        <span className="num text-[15px] font-black text-pink">{b.total}일 쉼</span>
      </p>
      {sentence && <p className="text-xs text-white/70">{sentence}</p>}
    </div>
  );
}

function PlanHead({ plan }: { plan: Plan }) {
  return (
    <div className="space-y-1">
      <p className="num text-[20px] font-black leading-tight">
        {longDate(plan.start)} – {longDate(plan.end)}
      </p>
      <p className="text-xs text-white/60">{holidayLine(plan)}</p>
    </div>
  );
}

/**
 * 결과 한 화면. 기본은 조합 카드를 한 장씩 좌우로 넘기고, list면 세로로 쌓아 스크롤한다.
 * 두 경우 모두 헤드라인과 하단 버튼은 제자리에 고정이다.
 */
export default function ResultPager({ plans, headline, note, onAddCalendar, onInvite, onBack, list = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const top = plans[0] ? planStats(plans[0]) : null;

  const go = (i: number) => {
    if (list) {
      cardRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const el = ref.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  /** 세로 목록: 위쪽에 가장 가까이 걸친 카드를 지금 보는 카드로 본다. 캘린더 담기는 이 카드를 담는다 */
  const updateListIndex = () => {
    const el = ref.current;
    if (!el) return;
    const limit = el.getBoundingClientRect().top + el.clientHeight * 0.4;
    let current = 0;
    cardRefs.current.forEach((card, i) => {
      if (card && card.getBoundingClientRect().top <= limit) current = i;
    });
    setIndex(current);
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
        <h1 className="font-[family-name:var(--font-jua),var(--font-noto)] text-[30px] font-normal leading-tight tracking-tight">
          {headline.map((part, i) =>
            part.hl ? (
              <span key={i} className="num text-brand">
                {part.text}
              </span>
            ) : (
              <span key={i}>{part.text}</span>
            ),
          )}
        </h1>
        {note && <p className="text-xs text-gray-600">{note}</p>}
      </div>

      <div
        ref={ref}
        onScroll={(e) =>
          list ? updateListIndex() : setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
        }
        className={`-mx-4 min-h-0 flex-1 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          list ? "overflow-y-auto pb-1" : "flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
        }`}
      >
        {list ? (
          // 자주 쉬기: 추천 조합들의 캘린더를 한 박스 안에 이어서 넣고, 박스 안을 스크롤한다
          <article aria-label="추천 조합 모음" className="divide-y divide-white/10 rounded-panel bg-board px-4 text-white">
            {plans.map((plan, i) => (
              <section
                key={plan.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-label={`조합 ${i + 1}`}
                className="space-y-3 py-7"
              >
                <PlanHead plan={plan} />
                {/* 마지막 줄 블록 아래의 라벨이 구성 박스와 겹치지 않게 여백을 둔다 */}
                <div className="pb-8">
                  <MonthCalendar plan={plan} compact />
                </div>
                <Breakdown plan={plan} />
              </section>
            ))}
          </article>
        ) : (
          plans.map((plan, i) => (
            <article
              key={plan.id}
              aria-label={`조합 ${i + 1}`}
              className="mr-3 flex w-full shrink-0 snap-center flex-col gap-3 overflow-hidden rounded-panel bg-board p-4 text-white last:mr-0"
            >
              <PlanHead plan={plan} />
              <div className="min-h-0 flex-1 overflow-hidden">
                <MonthCalendar plan={plan} compact />
              </div>
              <Breakdown plan={plan} />
            </article>
          ))
        )}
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
