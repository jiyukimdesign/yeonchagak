import { classifyDay, monthCells, monthsBetween, type DayKind } from "@/lib/calendar";
import type { Plan } from "@/lib/types";

const YEAR = 2027;
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/** 한눈에 보기 색: 연차 = 검정, 공휴일 = 연한 빨강 + 빨간 테두리, 주말 = 연한 회색 */
const OVERVIEW_CLASS: Record<DayKind, string> = {
  leave: "bg-ink text-white",
  holiday: "border border-accent bg-tint text-ink",
  weekend: "bg-gray-100 text-gray-500",
  outside: "text-ink",
};

export default function YearOverview({ selected }: { selected: Plan | null }) {
  const leave = new Set(selected?.leaveDates ?? []);
  // 선택한 연휴가 걸친 달은 달력 카드 전체에 테두리를 준다
  const planMonths = new Set(
    selected
      ? monthsBetween(selected.start, selected.end)
          .filter((m) => m.year === YEAR)
          .map((m) => m.month)
      : [],
  );

  return (
    <div className="grid grid-cols-4 gap-3">
      {MONTHS.map((month) => (
        <section
          key={month}
          className={`rounded-2xl bg-white p-3 ${
            planMonths.has(month) ? "ring-2 ring-ink" : "ring-1 ring-transparent"
          }`}
        >
          <h3 className="mb-2 text-xs font-bold">{month}월</h3>
          <div className="grid grid-cols-7 gap-[3px]">
            {monthCells(YEAR, month).map((date, i) => {
              if (!date) return <span key={`blank-${i}`} />;
              const kind = classifyDay(date, leave, true).kind;
              return (
                <span
                  key={date}
                  className={`flex h-5 items-center justify-center rounded text-[10px] font-medium ${OVERVIEW_CLASS[kind]}`}
                >
                  {Number(date.slice(8))}
                </span>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
