"use client";

import { useState } from "react";
import { fmt, longRange, planStats } from "@/lib/calendar";
import { holidayLine } from "@/lib/text";
import type { Plan } from "@/lib/types";
import PlanFormula from "./PlanFormula";
import TossCalendar from "./TossCalendar";
import YearSummary from "@/components/YearSummary";
import { summarizeYear } from "@/lib/yearSummary";
import TossSwipe from "./TossSwipe";
import { HINT, PRIMARY, SECONDARY, SUB, TITLE } from "./theme";
import { CAN_INVITE } from "@/lib/toss";

interface Props {
  plans: Plan[];
  /** index는 조합 카드 번호(0부터). 요약 카드는 onSummaryViewed로 알린다 */
  onCardViewed?: (index: number) => void;
  onSummaryViewed?: () => void;
  /** 골고루 쉬기면 첫 장에 1년 요약 카드를 둔다 */
  yearSummary?: boolean;
  /** 사용자가 입력한 연차 수. 요약 카드가 남긴 연차를 알려 주는 데 쓴다 */
  leaveTotal?: number;
  onAddAll?: (plans: Plan[]) => void;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  /** 조건 바꾸기 화면으로 간다 */
  onEdit: () => void;
  /** 조건을 바꿔 다시 잰 결과일 때 맨 위에 보이는 배너 */
  banner?: { detail: string; showingPrev: boolean; onToggle: () => void };
  /** 연차를 "몰라요"로 채운 결과면 헤드라인을 "기본 연차 N개로"로 쓴다 */
  basicLeave?: boolean;
  /** 추천이 0개일 때: 원인 한 줄과, 원인 조건을 빼고 다시 재는 버튼 */
  empty?: { line: string; relaxLabel?: string; onRelax?: () => void; loading?: boolean };
}

/** 조건을 바꿔 다시 잰 결과 위 배너 */
export function ResultBanner({ banner }: { banner: { detail: string; showingPrev: boolean; onToggle: () => void } }) {
  return (
    <div className="mb-1 flex items-center gap-3 rounded-2xl bg-[#E8F0FE] px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-bold text-[#3B6CF6]">{banner.showingPrev ? "이전 조건의 결과예요" : "바꾼 조건으로 다시 쟀어요"}</p>
        <p className="truncate text-[13px] text-[#4E5968]">{banner.detail}</p>
      </div>
      <button type="button" onClick={banner.onToggle} className="shrink-0 rounded-lg px-2 py-1.5 text-[13px] font-bold text-[#3B6CF6] active:bg-white/60">
        {banner.showingPrev ? "새 결과" : "이전 결과"}
      </button>
    </div>
  );
}

/** example이면 B 첫 화면의 예시 카드: 번호·라벨 없이 "연차 N개가 있다면" 헤드라인과 작은 달력을 쓴다 */
export function Card({ plan, play, index, total, label, basicLeave, example = false }: { plan: Plan; play: boolean; index: number; total: number; label: string; basicLeave: boolean; example?: boolean }) {
  const { totalDays, leaveCount } = planStats(plan);
  return (
    <>
      {example ? (
        <h1 className="whitespace-pre-line text-[20px] font-bold leading-[1.35] tracking-tight">
          연차 {fmt(leaveCount)}개가 있다면{"\n"}
          <span className="text-[#3B6CF6]">{fmt(totalDays)}일</span> 쉴 수 있어요
        </h1>
      ) : (
        <>
          {label && (
            <p className="num mb-2 text-sm font-bold text-[#8B95A1]">
              {label} {index + 1}/{total}
            </p>
          )}
          <h1 className={TITLE}>
            {basicLeave && "기본 "}연차 {fmt(leaveCount)}개로{"\n"}
            <span className="text-[#3B6CF6]">{fmt(totalDays)}일</span> 쭉 쉴 수 있어요
          </h1>
        </>
      )}
      <p className={`${SUB} mt-2`}>{longRange(plan.start, plan.end, " ~ ")}</p>
      <p className={HINT}>{holidayLine(plan, ", ")}</p>
      <div className={example ? "mt-1" : "mt-3"}>
        {/* 카드가 처음 보일 때 한 번만 재생한다. 다시 넘겨 와도 끝난 모습 그대로 둔다 */}
        <TossCalendar plan={plan} play={play} mini={example} still={example} />
      </div>
      {example ? <div className="my-5 h-px bg-[#F2F4F6]" /> : <div className="-mx-6 my-4 h-3 bg-[#F2F4F6]" />}
      <PlanFormula plan={plan} />
    </>
  );
}

/** 결과: 조합 카드를 좌우로 넘긴다 */
export default function TossResult({ plans, onCardViewed, onSummaryViewed, yearSummary = false, leaveTotal, onAddAll, onAddCalendar, onInvite, onEdit, banner, basicLeave = false, empty }: Props) {
  const [index, setIndex] = useState(0);
  const offset = yearSummary ? 1 : 0;
  const onSummary = yearSummary && index === 0;

  return (
    <>
      {banner && <ResultBanner banner={banner} />}
      {plans.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center gap-4 text-center">
          <div className="space-y-2">
            <p className="text-lg font-bold">조건에 맞는 연휴를 못 찾았어요</p>
            {empty && <p className={SUB}>{empty.line}</p>}
          </div>
          {empty?.relaxLabel && empty.onRelax && (
            <button type="button" className={PRIMARY} disabled={empty.loading} onClick={empty.onRelax}>
              {empty.loading ? "재는 중…" : `${empty.relaxLabel} 빼고 다시 재기`}
            </button>
          )}
          <button type="button" className={SECONDARY} onClick={onEdit}>
            조건 바꾸기
          </button>
        </div>
      ) : (
        <>
          <TossSwipe
            plans={plans}
            renderCard={(plan, play, i) => <Card plan={plan} play={play} index={i} total={plans.length} label={yearSummary ? "1년 계획" : "추천순"} basicLeave={basicLeave} />}
            summary={yearSummary ? (go) => <YearSummary summary={summarizeYear(plans, leaveTotal)} theme="toss" onSelect={(i) => go(i + 1)} /> : undefined}
            // Amplitude: 카드가 바뀔 때마다(처음 보이는 카드 포함) 보낸다
            onIndexChange={(i) => {
              setIndex(i);
              if (yearSummary && i === 0) onSummaryViewed?.();
              else onCardViewed?.(i - offset);
            }}
          />
          <div className="space-y-2">
            {onSummary ? (
              <>
                <button type="button" className={PRIMARY} onClick={() => onAddAll?.(plans)}>
                  {plans.length}번의 연휴 한 번에 담기
                </button>
                <p className="py-1.5 text-center text-sm text-[#8B95A1]">옆으로 넘겨 하나씩 보기</p>
              </>
            ) : (
              <button type="button" className={PRIMARY} onClick={() => onAddCalendar(plans[index - offset] ?? plans[0])}>
                캘린더에 담기
              </button>
            )}
            <div className={`grid gap-2 ${CAN_INVITE ? "grid-cols-2" : "grid-cols-1"}`}>
              {CAN_INVITE && (
                <button type="button" className={SECONDARY} onClick={onInvite}>
                  친구랑 맞추기
                </button>
              )}
              <button type="button" className={SECONDARY} onClick={onEdit}>
                조건 바꾸기
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
