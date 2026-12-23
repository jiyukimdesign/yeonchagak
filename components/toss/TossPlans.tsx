"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import PlanListItem from "./PlanListItem";
import PlanDetail from "./PlanDetail";
import { ResultBanner } from "./TossResult";
import { PRIMARY, SECONDARY, SUB, TITLE } from "./theme";
import { CAN_INVITE, IS_TOSS } from "@/lib/toss";
import { resetScroll } from "@/lib/scroll";

interface Props {
  plans: Plan[];
  /** "기본 연차 15개, 최대한 길게" */
  conditionLine: string;
  /** 목록 보조 문장. 정렬 기준에 맞춰 쓴다 */
  sortNote: string;
  basicLeave: boolean;
  banner?: { detail: string; showingPrev: boolean; onToggle: () => void };
  /** 상세를 볼 때마다 부른다. index는 순위-1(plan_card_viewed의 card_index는 index+1) */
  onCardViewed: (index: number) => void;
  onAddCalendar: (plan: Plan) => void;
  onInvite: () => void;
  onEdit: () => void;
}

/** 최대한 길게·연차 아끼기·주말 붙이기의 결과: 순위 목록 → 하나를 누르면 상세(달력). 추천이 1개면 바로 상세 */
export default function TossPlans({ plans, conditionLine, sortNote, basicLeave, banner, onCardViewed, onAddCalendar, onInvite, onEdit }: Props) {
  // 순위순으로 놓는다(recommend()는 날짜순으로 내보낸다)
  const ranked = useMemo(() => [...plans].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0)), [plans]);
  const total = ranked.length;
  const [detail, setDetail] = useState<number | null>(total === 1 ? 0 : null);

  const notified = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (notified.current === detail) return; // 개발 모드(StrictMode)에서 두 번 보내지 않게
    notified.current = detail;
    if (detail === null) track("plan_list_viewed", { count: total });
    else onCardViewed(detail);
    // 목록이 열리거나 상세 순위가 바뀔 때만 알린다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail]);

  // 목록 ↔ 상세를 오갈 때마다 맨 위로
  useEffect(() => resetScroll(), [detail]);

  if (detail !== null) {
    return (
      <PlanDetail
        plans={ranked}
        index={detail}
        onIndexChange={setDetail}
        position={(i, n) => (IS_TOSS ? `${i + 1}위` : `${i + 1}위 / ${n}개`)}
        addLabel="캘린더에 담기"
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
        <div className="flex items-center justify-between gap-2 pl-1.5">
          <p className="text-[13px] font-bold text-[#8B95A1]">{conditionLine}</p>
          {basicLeave && (
            <button type="button" onClick={onEdit} className="shrink-0 text-[13px] font-bold text-[#3B6CF6]">
              내 연차로 고치기
            </button>
          )}
        </div>
        <h1 className={`${TITLE} mt-2 pl-1.5`}>
          쉴 수 있는 연휴 <span className="text-[#3B6CF6]">{total}개</span>를{"\n"}찾았어요
        </h1>
        <p className={`${SUB} mt-2 pl-1.5`}>{sortNote}</p>
        <ul className="mt-6 space-y-2.5 pb-2">
          {ranked.map((plan, i) => (
            <li key={plan.id}>
              <PlanListItem
                plan={plan}
                rank={i + 1}
                onClick={() => {
                  track("plan_list_item_clicked", { rank: i + 1 });
                  setDetail(i);
                }}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className={`grid gap-2 pt-3 ${CAN_INVITE ? "grid-cols-2" : "grid-cols-1"}`}>
        {CAN_INVITE && (
          <button type="button" className={SECONDARY} onClick={onInvite}>
            친구랑 맞추기
          </button>
        )}
        <button type="button" className={SECONDARY} onClick={onEdit}>
          조건 바꾸기
        </button>
      </div>
    </>
  );
}
