"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";
import { type AvoidRange, AVOID_MAX, AVOID_MIN, rangeDays, rangeSummary } from "@/lib/avoid";
import { WEEKDAYS, addDays, holidayName, monthCells, weekday } from "@/lib/calendar";
import { HINT, PRIMARY } from "./theme";

const DARK = "var(--color-yg-exclude-edge)";
const BAND = "var(--color-yg-line)";
const RED = "var(--color-yg-holiday)";
const INK = "var(--color-yg-text-default)";
/** 달력에 쓰는 짧은 이름. 계산·데이터(`holidays.json`)의 이름은 그대로 둔다 */
const SHORT_NAME: Record<string, string> = { "국회의원 선거일": "선거일" };
/** 결과 캘린더(TossCalendar)와 같은 칸: 띠 36px + 간격 4px + 이름 14px */
const CELL_H = "block h-[54px]";

interface Props {
  /** 달 칩으로 이미 뺀 달. 흐리게 보이고 누를 수 없다 */
  avoidMonths: number[];
  /** 이미 고른 기간. 처음 보이는 달을 정하는 데 쓴다 */
  ranges: AvoidRange[];
  onConfirm: (range: AvoidRange) => void;
  /** 저장하지 않고 닫는다 */
  onClose: () => void;
}

const ym = (iso: string) => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) });

/** 피할 기간 고르기 바텀시트. 열 때마다 새로 만들어 쓴다(열려 있을 때만 그린다) */
export default function TossRangeSheet({ avoidMonths, ranges, onConfirm, onClose }: Props) {
  const last = ranges[ranges.length - 1];
  const [view, setView] = useState(ym(last ? last.start : AVOID_MIN));
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const { toast, show } = useToast(2000, true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const key = view.year * 12 + view.month;
  const atStart = key <= ym(AVOID_MIN).year * 12 + ym(AVOID_MIN).month;
  const atEnd = key >= ym(AVOID_MAX).year * 12 + ym(AVOID_MAX).month;
  const move = (delta: number) => {
    const n = key + delta - 1;
    setView({ year: Math.floor(n / 12), month: (n % 12) + 1 });
  };

  const tap = (date: string) => {
    if (start === null || end !== null) {
      setStart(date);
      setEnd(null);
    } else if (date >= start) {
      setEnd(date);
    } else {
      setStart(date);
    }
  };

  const range = start && end ? { start, end } : null;
  const viewBlocked = avoidMonths.includes(view.month);

  return (
    <div className="fixed inset-0 z-[60]">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label="피할 기간 고르기" className="absolute inset-x-0 bottom-0 mx-auto max-h-[94%] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-white px-6 pb-6 pt-6 text-yg-text-strong">
        <p className="text-xl font-bold">피할 기간 고르기</p>
        <p className="mt-1 text-[15px] text-yg-text-weak">시작하는 날과 끝나는 날을 차례로 눌러요</p>

        <div className="mt-5 flex items-center justify-between">
          <button type="button" aria-label="이전 달" disabled={atStart} onClick={() => move(-1)} className="flex size-10 items-center justify-center rounded-full disabled:opacity-30">
            <ChevronLeft aria-hidden className="size-6" />
          </button>
          <p className="num text-[17px] font-bold" aria-live="polite">
            {view.year}년 {view.month}월
          </p>
          <button type="button" aria-label="다음 달" disabled={atEnd} onClick={() => move(1)} className="flex size-10 items-center justify-center rounded-full disabled:opacity-30">
            <ChevronRight aria-hidden className="size-6" />
          </button>
        </div>
        {/* 결과 카드의 달력과 같은 모양: 주 단위 띠, 동그란 날짜, 아래 작은 이름 */}
        <div className="mt-3 grid grid-cols-7 gap-y-4 text-center">
          {WEEKDAYS.map((w, i) => (
            <span key={w} className={`pb-1 text-xs ${i === 0 || i === 6 ? "text-yg-holiday" : "text-yg-text-weak"}`}>
              {w}
            </span>
          ))}
          {monthCells(view.year, view.month).map((date, i) => {
            if (!date) return <span key={`b${i}`} className={CELL_H} />;
            const isEdge = date === start || date === end;
            const col = weekday(date);
            const name = holidayName(date);
            // 주말·공휴일·대체공휴일은 모두 빨강
            const red = col === 0 || col === 6 || name !== undefined;
            // 직접 고른 기간과 달 칩으로 뺀 달은 같은 회색 띠로 그린다. 뺀 달에는 끝점 원이 없어서 구분된다
            const monthKey = `${view.year}-${String(view.month).padStart(2, "0")}`;
            const inBand = (d: string) => (range !== null && d >= range.start && d <= range.end) || (viewBlocked && d.startsWith(monthKey));
            const prev = addDays(date, -1);
            const next = addDays(date, 1);
            const band = inBand(date);
            const capLeft = col === 0 || !inBand(prev) || date.endsWith("-01");
            const capRight = col === 6 || !inBand(next) || next.endsWith("-01");
            return (
              <button
                key={date}
                type="button"
                aria-disabled={viewBlocked}
                aria-pressed={isEdge}
                aria-label={`${view.month}월 ${Number(date.slice(8))}일${name ? ` ${name}` : ""}`}
                onClick={() => (viewBlocked ? show(`${view.month}월은 이미 뺀 달이에요`) : tap(date))}
                className="min-w-0"
              >
                {/* 결과 캘린더와 같은 모양: 36px 띠 위에 40px 원, 아래에 10px 이름 */}
                <span className="relative flex h-9 items-center justify-center">
                  {band && (
                    <span
                      aria-hidden
                      style={{ background: BAND }}
                      // 칸 사이에 실금이 보이지 않게 오른쪽으로 1px 겹친다
                      className={`absolute inset-y-0 left-0 -right-px ${capLeft ? "rounded-l-full" : ""} ${capRight ? "!right-0 rounded-r-full" : ""}`}
                    />
                  )}
                  <span
                    className="num relative flex size-10 shrink-0 items-center justify-center rounded-full text-[16px]"
                    style={isEdge ? { background: DARK, color: "white", fontWeight: 700 } : { color: red ? RED : INK }}
                  >
                    {Number(date.slice(8))}
                  </span>
                </span>
                {/* 한 줄 유지. 칸보다 길면 flex 가운데 맞춤이라 양옆으로 고르게 넘친다(옆 칸에 이름이 없는 날이라 안 겹친다) */}
                <span className="mt-1 flex h-3.5 justify-center whitespace-nowrap text-[10px] leading-[14px] text-yg-holiday">{name ? (SHORT_NAME[name] ?? name) : ""}</span>
              </button>
            );
          })}
          {/* 달마다 줄 수가 달라도 시트 높이가 변하지 않게 항상 6주(42칸)를 채운다 */}
          {Array.from({ length: Math.max(0, 42 - monthCells(view.year, view.month).length) }, (_, i) => (
            <span key={`pad${i}`} className={CELL_H} />
          ))}
        </div>

        {start && (
          <div role="status" className="mt-4">
            <p className={HINT}>{range ? `${rangeDays(range)}일을 빼요` : "빼는 기간"}</p>
            <p className={`num text-[16px] font-bold ${range ? "text-yg-text-strong" : "text-yg-text-weak"}`}>
              {range ? rangeSummary(range) : "끝나는 날을 눌러 주세요"}
            </p>
          </div>
        )}
        <button type="button" disabled={range === null} onClick={() => range && onConfirm(range)} className={`${PRIMARY} mt-4`}>
          이 기간 빼기
        </button>
      </div>
      {toast}
    </div>
  );
}
