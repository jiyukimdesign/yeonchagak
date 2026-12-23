"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fmt, longDate } from "@/lib/calendar";
import { holidayLine } from "@/lib/text";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import { leaveByMonth, summarizeYear, yearHeadline } from "@/lib/yearSummary";
import PlanDetail from "./PlanDetail";
import { ResultBanner } from "./TossResult";
import { HINT, PRIMARY, SECONDARY, SUB, TITLE } from "./theme";
import { CAN_INVITE } from "@/lib/toss";
import { resetScroll } from "@/lib/scroll";

interface Props {
  plans: Plan[];
  leaveTotal: number;
  /** "연차 15개, 골고루 쉬기" */
  conditionLine: string;
  basicLeave: boolean;
  banner?: { detail: string; showingPrev: boolean; onToggle: () => void };
  /** 목록(요약)이 보일 때마다 */
  onSummaryViewed: () => void;
  /** 연휴 상세를 볼 때마다. index는 0부터(plan_card_viewed의 card_index는 index+1) */
  onCardViewed: (index: number) => void;
  onAddAll: (plans: Plan[]) => void;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onEdit: () => void;
}

/** "1월 1일(금) ~ 6일(수)", 달이 바뀌면 "2월 27일(토) ~ 3월 2일(화)". 해를 넘기면 끝 날짜에만 연도를 쓴다 */
function rangeLine(start: string, end: string): string {
  const endText = longDate(end);
  if (start.slice(0, 4) !== end.slice(0, 4)) return `${longDate(start)} ~ ${end.slice(0, 4)}년 ${endText}`;
  return `${longDate(start)} ~ ${start.slice(5, 7) === end.slice(5, 7) ? endText.replace(/^\d+월 /, "") : endText}`;
}

/** 골고루 쉬기 결과: 연휴 목록(월 막대 포함) → 하나를 누르면 상세. 연휴 상세는 다른 결과와 같은 화면을 쓴다 */
export default function TossYear({ plans, leaveTotal, conditionLine, basicLeave, banner, onSummaryViewed, onCardViewed, onAddAll, onAddCalendar, onInvite, onEdit }: Props) {
  const summary = summarizeYear(plans, leaveTotal);
  const months = leaveByMonth(summary);
  const [line1, line2] = yearHeadline(summary);
  const total = plans.length;
  const [detail, setDetail] = useState<number | null>(null);

  const notified = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (notified.current === detail) return; // 개발 모드(StrictMode)에서 두 번 보내지 않게
    notified.current = detail;
    if (detail === null) onSummaryViewed();
    else onCardViewed(detail);
    // 목록이 열리거나 상세가 바뀔 때만 알린다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail]);

  // 목록 ↔ 상세를 오갈 때마다 맨 위로
  useEffect(() => resetScroll(), [detail]);

  if (detail !== null) {
    return (
      <PlanDetail
        plans={plans}
        index={detail}
        onIndexChange={setDetail}
        position={(i, n) => `${i + 1}번째 / ${n}번`}
        addLabel="이 연휴만 담기"
        basicLeave={basicLeave}
        onBack={() => setDetail(null)}
        onAdd={onAddCalendar}
        onInvite={onInvite}
      />
    );
  }

  return (
    <>
      {banner && <ResultBanner banner={banner} />}
      <div className="min-h-0 flex-1 overflow-y-auto pt-6 [scrollbar-width:none]">
        <p className="pl-1.5 text-[13px] font-bold text-[#8B95A1]">{conditionLine}</p>
        <h1 className={`${TITLE} mt-2 pl-1.5`}>
          {line1}
          {"\n"}
          {line2.split(/(\d+번)/).map((part, i) =>
            /^\d+번$/.test(part) ? (
              <span key={i} className="text-[#3B6CF6]">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </h1>
        <p className={`${SUB} mt-2 pl-1.5`}>모두 합쳐 {fmt(summary.totalDays)}일 쉬어요. 눌러서 달력을 확인해요</p>
        {summary.unused > 0 && <p className={`${HINT} pl-1.5`}>연차 {summary.unused}개는 남겨뒀어요</p>}

        <div className="mt-6 cursor-default space-y-1.5" role="img" aria-label="월별 연차 사용량">
          <div className="grid grid-cols-12 gap-1">
            {months.map((n, i) => (
              <span key={i} className={`h-2 rounded-full ${n > 0 ? "bg-[#3B6CF6]" : "bg-[#E5E8EB]"}`} />
            ))}
          </div>
          <div className="grid grid-cols-12 gap-1 text-center text-xs">
            {months.map((n, i) => (
              <span key={i} className={`num ${n > 0 ? "font-bold text-[#3B6CF6]" : "text-[#B0B8C1]"}`}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>

        <ul className="mt-4 divide-y divide-[#F2F4F6] pb-2">
          {summary.trips.map((trip, i) => (
            <li key={trip.plan.id}>
              <button
                type="button"
                onClick={() => {
                  track("plan_list_item_clicked", { rank: i + 1 });
                  setDetail(i);
                }}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-bold text-[#191F28]">{holidayLine(trip.plan, ", ")}</span>
                  <span className="num mt-0.5 block text-[12px] text-[#8B95A1]">{rangeLine(trip.plan.start, trip.plan.end)}</span>
                </span>
                <span className="num shrink-0 text-right">
                  <span className="block text-[15px] font-bold text-[#191F28]">{fmt(trip.totalDays)}일</span>
                  <span className="mt-0.5 block text-[11px] font-semibold text-[#3B6CF6]">연차 {fmt(trip.leave)}</span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-[#B0B8C1]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2 pt-3">
        <button type="button" className={PRIMARY} onClick={() => onAddAll(plans)}>
          {total}번의 연휴 한 번에 담기
        </button>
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
  );
}
