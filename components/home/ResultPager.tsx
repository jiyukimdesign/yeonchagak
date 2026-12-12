"use client";

import { useEffect, useRef, useState } from "react";
import { fmt, longRange, planBreakdown, planStats } from "@/lib/calendar";
import type { HeadlinePart } from "@/lib/headline";
import { defaultWhy, efficiencyLine, holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import MonthCalendar from "@/components/MonthCalendar";
import YearSummary from "@/components/YearSummary";
import { summarizeYear } from "@/lib/yearSummary";
import { Button } from "@/components/ui/button";

interface Props {
  plans: Plan[];
  headline: HeadlinePart[];
  note: string | null;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onBack: () => void;
  /** 카드를 넘겨서 새 카드가 보일 때(처음 카드는 제외). index는 0부터 */
  onCardViewed?: (index: number) => void;
  /** 골고루 쉬기면 첫 장에 1년 요약 카드를 둔다. 이 카드가 보이면 onSummaryViewed를 부른다 */
  yearSummary?: boolean;
  /** 사용자가 입력한 연차 수. 요약 카드가 남긴 연차를 알려 주는 데 쓴다 */
  leaveTotal?: number;
  onSummaryViewed?: () => void;
  onAddAll?: (plans: Plan[]) => void;
}

const CHIP = "num inline-flex items-center rounded-[8px] px-2 py-1 text-xs font-black text-ink";

/** 하단 박스: 연차 8일 + 공휴일 4일 + 주말 5일 = 17일 쉼. 칩 색은 달력 블록 색과 같다 */
function Breakdown({ plan }: { plan: Plan }) {
  const b = planBreakdown(plan);
  const parts = [
    ...(b.leaveByYear.length > 0 ? b.leaveByYear.map((r) => ({ label: `${r.year}년 연차`, n: r.n })) : [{ label: "연차", n: b.leave }]).map((r) => ({ ...r, className: "bg-pink-soft" })),
    { label: "반차", n: b.half, className: "bg-[linear-gradient(90deg,var(--color-pink-soft)_50%,#ffffff_50%)]" },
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
              {p.label} {fmt(p.n)}일
            </span>
          </span>
        ))}
        <span aria-hidden>=</span>
        <span className="num text-[15px] font-black text-pink">총 {fmt(b.total)}일</span>
      </p>
      {sentence && <p className="text-xs text-white/70">{sentence}</p>}
    </div>
  );
}

function PlanHead({ plan, index, total, label }: { plan: Plan; index: number; total: number; label: string }) {
  return (
    <div className="space-y-1">
      <p className="num text-xs font-bold text-white/60">
        {label} · {index + 1}/{total}
      </p>
      <p className="num text-[20px] font-black leading-tight">
        {longRange(plan.start, plan.end)}
      </p>
      <p className="text-xs text-white/60">{holidayLine(plan)}</p>
    </div>
  );
}

/** 결과 한 화면: 조합 카드를 한 장씩 좌우로 넘긴다. 스크롤 없이 헤드라인과 버튼이 항상 보인다 */
export default function ResultPager({ plans, headline, note, onAddCalendar, onInvite, onBack, onCardViewed, yearSummary = false, leaveTotal, onSummaryViewed, onAddAll }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const top = plans[0] ? planStats(plans[0]) : null;
  const lastViewed = useRef(0);
  const offset = yearSummary ? 1 : 0;
  const onSummary = yearSummary && index === 0;

  // 첫 카드는 스크롤 없이 보이므로 요약 카드가 첫 장이면 열릴 때 한 번 알린다
  useEffect(() => {
    if (yearSummary) onSummaryViewed?.();
    // 결과가 열릴 때 한 번만 알리면 된다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        onScroll={(e) => {
          const next = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
          setIndex(next);
          if (next !== lastViewed.current) {
            lastViewed.current = next;
            if (yearSummary && next === 0) onSummaryViewed?.();
            else onCardViewed?.(next - offset);
          }
        }}
        className="-mx-4 flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {yearSummary && (
          <article aria-label="1년 요약" className="mr-3 flex min-h-0 w-full shrink-0 snap-center flex-col overflow-hidden rounded-panel bg-board p-4 text-white">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <YearSummary summary={summarizeYear(plans, leaveTotal)} theme="tetris" onSelect={(i) => go(i + 1)} />
            </div>
          </article>
        )}
        {plans.map((plan, i) => (
          <article
            key={plan.id}
            aria-label={`조합 ${i + 1}`}
            className="mr-3 flex min-h-0 w-full shrink-0 snap-center flex-col gap-3 overflow-hidden rounded-panel bg-board p-4 text-white last:mr-0"
          >
            {/* 화면이 낮아 내용이 길어지면 이 영역만 스크롤하고, 아래 구성 박스는 제자리에 둔다 */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <PlanHead plan={plan} index={i} total={plans.length} label={yearSummary ? "1년 계획" : "추천순"} />
              <MonthCalendar plan={plan} compact />
            </div>
            <div className="shrink-0">
              <Breakdown plan={plan} />
            </div>
          </article>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="조합 선택">
        {[...(yearSummary ? [{ id: "summary" }] : []), ...plans].map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={yearSummary && i === 0 ? "1년 요약" : `조합 ${i + 1 - offset}`}
            onClick={() => go(i)}
            className={`h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-board" : "w-2.5 bg-gray-300"}`}
          />
        ))}
      </div>

      <div className="space-y-2.5">
        {onSummary ? (
          <>
            <Button type="button" variant="accent" size="cta" className="w-full" onClick={() => onAddAll?.(plans)}>
              {plans.length}번의 연휴 한 번에 담기
            </Button>
            <p className="py-1.5 text-center text-sm text-gray-600">옆으로 넘겨 하나씩 보기</p>
          </>
        ) : (
          <Button type="button" variant="accent" size="cta" className="w-full" onClick={() => onAddCalendar(plans[index - offset] ?? plans[0])}>
            캘린더에 담기
          </Button>
        )}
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
