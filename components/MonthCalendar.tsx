import {
  WEEKDAYS,
  addDays,
  classifyDay,
  holidayName,
  monthCells,
  monthsBetween,
} from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import { DAY_CLASS } from "./dayStyles";

const MAX_LABEL_CHARS = 4;

/** 4글자를 넘는 이름은 반으로 나눠 두 줄로 쓴다 */
function labelLines(name: string): string[] {
  if (name.length <= MAX_LABEL_CHARS) return [name];
  const mid = Math.ceil(name.length / 2);
  return [name.slice(0, mid), name.slice(mid)];
}

function toWeeks(cells: (string | null)[]): (string | null)[][] {
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const week = cells.slice(i, i + 7);
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

interface Props {
  plan: Pick<Plan, "start" | "end" | "leaveDates">;
}

/** 연휴가 걸친 달을 달력으로 보여준다. 연휴와 겹치는 주만 남긴다 */
export default function MonthCalendar({ plan }: Props) {
  const leave = new Set(plan.leaveDates);
  const inPlan = (date: string | null) => !!date && date >= plan.start && date <= plan.end;

  return (
    <div className="space-y-5">
      {monthsBetween(plan.start, plan.end).map(({ year, month }) => {
        const weeks = toWeeks(monthCells(year, month)).filter((week) => week.some(inPlan));
        return (
          <section key={`${year}-${month}`}>
            <h3 className="mb-2 text-sm font-bold">
              <span className="num">{year}</span>년 <span className="num">{month}</span>월
            </h3>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {WEEKDAYS.map((w, i) => (
                <span key={w} className={`pb-1 ${i === 0 ? "text-accent" : "text-gray-500"}`}>
                  {w}
                </span>
              ))}
              {weeks.flat().map((date, i) => {
                if (!date) return <span key={`blank-${i}`} />;
                const day = classifyDay(date, leave, inPlan(date));
                // 공휴일 이름은 같은 이름이 이어지는 구간의 첫 칸에만 쓴다
                const label =
                  day.kind === "leave"
                    ? "연차"
                    : day.kind === "holiday" && holidayName(addDays(date, -1)) !== day.name
                      ? day.name
                      : undefined;
                return (
                  <span
                    key={date}
                    className={`flex h-12 flex-col items-center justify-center rounded-cell font-medium ${DAY_CLASS[day.kind]}`}
                  >
                    <span className="num text-[13px]">{Number(date.slice(8))}</span>
                    {label &&
                      labelLines(label).map((line) => (
                        <span key={line} className="text-[9px] font-normal leading-tight">
                          {line}
                        </span>
                      ))}
                  </span>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
