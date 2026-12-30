"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { type AvoidRange, MAX_AVOID_RANGES, rangeDays } from "@/lib/avoid";
import { longRange } from "@/lib/calendar";
import { track } from "@/lib/track";
import TossMonths from "./TossMonths";
import TossRangeSheet from "./TossRangeSheet";

interface Props {
  months: number[];
  ranges: AvoidRange[];
  onMonthsChange: (months: number[]) => void;
  onRangesChange: (ranges: AvoidRange[]) => void;
  /** 이벤트에 붙일 출처 */
  source: "onboarding" | "edit" | "invite";
  monthCols?: 4 | 6;
  /** true면 "빼고 싶은 달"은 그리지 않고 날짜로 정하기만 보인다(친구 초대 화면은 달을 따로 그린다) */
  hideMonths?: boolean;
}

/** 피하고 싶은 때: 빼고 싶은 달 + 날짜로 정하기. 온보딩 3단계와 조건 바꾸기 시트가 함께 쓴다 */
export default function TossAvoid({ months, ranges, onMonthsChange, onRangesChange, source, monthCols = 4, hideMonths = false }: Props) {
  const [picking, setPicking] = useState(false);
  const full = ranges.length >= MAX_AVOID_RANGES;

  const toggleMonth = (m: number) => {
    const on = !months.includes(m);
    track("avoid_month_toggle", { month: m, on });
    onMonthsChange(on ? [...months, m].sort((a, b) => a - b) : months.filter((x) => x !== m));
  };

  return (
    <div className="space-y-7">
      {!hideMonths && (
        <section>
          <h2 className="mb-3 pl-1.5 text-[15px] font-bold">빼고 싶은 달</h2>
          <TossMonths tone="dark" cols={monthCols} selected={months} onToggle={toggleMonth} />
        </section>
      )}

      <section>
        <h2 className="mb-3 pl-1.5 text-[15px] font-bold">날짜로 정하기</h2>
        <ul className="space-y-2">
          {ranges.map((r, i) => (
            <li key={`${r.start}_${r.end}`} className="flex items-center gap-3 rounded-2xl bg-yg-surface px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="num block text-[16px] font-bold">{longRange(r.start, r.end, " ~ ")}</span>
                <span className="num block text-[13px] text-yg-text-default">
                  {rangeDays(r)}일 빼요
                </span>
              </span>
              <button type="button" aria-label="이 기간 지우기" onClick={() => onRangesChange(ranges.filter((_, j) => j !== i))} className="flex size-9 shrink-0 items-center justify-center rounded-full text-yg-text-default active:bg-yg-line">
                <X aria-hidden className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled={full}
          onClick={() => setPicking(true)}
          className="mt-2 flex h-14 w-full items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-yg-text-disabled text-[15px] font-bold text-yg-text-default disabled:opacity-40"
        >
          <Plus aria-hidden className="size-5" />
          기간 직접 고르기
        </button>
        {full && <p className="mt-2 pl-1.5 text-[13px] text-yg-text-weak">기간은 {MAX_AVOID_RANGES}개까지 고를 수 있어요</p>}
      </section>

      {picking && (
        <TossRangeSheet
          avoidMonths={months}
          ranges={ranges}
          onClose={() => setPicking(false)}
          onConfirm={(range) => {
            track("avoid_range_add", { days: rangeDays(range), source });
            onRangesChange([...ranges, range].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end)));
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
