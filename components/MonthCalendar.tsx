import {
  WEEKDAYS,
  addDays,
  classifyDay,
  monthsBetween,
  weekday,
} from "@/lib/calendar";
import type { Plan } from "@/lib/types";
import { DAY_CLASS, HALF_FRONT_CLASS } from "./dayStyles";

const MAX_LABEL_CHARS = 4;

/** 4글자를 넘는 이름은 반으로 나눠 두 줄로 쓴다 */
function labelLines(name: string): string[] {
  if (name.length <= MAX_LABEL_CHARS) return [name];
  const mid = Math.ceil(name.length / 2);
  return [name.slice(0, mid), name.slice(mid)];
}

/** 점선 칸은 블록의 아래 그림자 3px만큼 더 키운다 */
function cellHeight(outside: boolean, compact?: boolean): string {
  if (compact) return outside ? "!h-[calc(40px+var(--tile-lift))]" : "h-10";
  return outside ? "!h-[calc(48px+var(--tile-lift))]" : "h-12";
}

interface Props {
  plan: Pick<Plan, "start" | "end" | "leaveDates" | "halfDates">;
  /** 한 화면에 넣을 때 칸 높이를 줄인다 */
  compact?: boolean;
}

/** 연휴가 걸친 주만 이어서 보여준다. 달이 바뀌어도 달력을 나누지 않고 한 판에 붙인다 */
export default function MonthCalendar({ plan, compact }: Props) {
  const leave = new Set(plan.leaveDates);
  const inPlan = (date: string) => date >= plan.start && date <= plan.end;

  // 연휴 앞뒤에 붙은 반차 날도 달력에 함께 보이게 범위를 넓힌다
  const halfDates = plan.halfDates ?? [];
  const halfSet = new Set(halfDates);
  const rangeStart = halfDates.reduce((m, d) => (d < m ? d : m), plan.start);
  const rangeEnd = halfDates.reduce((m, d) => (d > m ? d : m), plan.end);
  const first = addDays(rangeStart, -weekday(rangeStart));
  const last = addDays(rangeEnd, 6 - weekday(rangeEnd));
  const dates: string[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) dates.push(d);

  const months = monthsBetween(rangeStart, rangeEnd);
  const startYear = months[0].year;
  const title =
    months.length === 1
      ? `${startYear}년 ${months[0].month}월`
      : `${startYear}년 ${months.map((m, i) => (i > 0 && m.year !== startYear ? `${m.year}년 ${m.month}월` : `${m.month}월`)).join(" · ")}`;

  return (
    <section>
      <h3 className="mb-4 mt-4 text-center text-sm font-bold text-white">
        <span className="num">{title}</span>
      </h3>
      <div className="grid grid-cols-7 gap-x-1 gap-y-8 text-center text-xs">
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={`-mb-5 pb-1 ${i === 0 || i === 6 ? "text-pink" : "text-white/60"}`}>
            {w}
          </span>
        ))}
        {dates.map((date) => {
          const day = classifyDay(date, leave, inPlan(date), halfSet);
          // 블록 아래 글씨: 연차는 "연차", 공휴일은 이어지는 날마다 이름, 주말은 "주말"
          // 연휴 구간 안의 주말에만 "주말"을 쓴다(구간 밖 칸은 kind가 outside라 글씨가 없다)
          const label = day.kind === "leave" ? "연차" : day.kind === "half" ? "반차" : day.kind === "holiday" ? day.name : day.kind === "weekend" ? "주말" : undefined;
          const dayNum = Number(date.slice(8));
          // 달이 바뀌는 1일은 "5/1"로 써서 경계를 알려 준다
          const numText = dayNum === 1 && date !== plan.start ? `${Number(date.slice(5, 7))}/1` : dayNum;
          return (
            <span key={date} className="relative">
              <span
                className={`flex flex-col items-center justify-center font-bold ${
                  // 연휴 앞 반차는 오후라 오른쪽을 칠한다. 두 배경 클래스가 겹치지 않게 통째로 바꾼다
                  day.kind === "half" && date < plan.start ? HALF_FRONT_CLASS : DAY_CLASS[day.kind]
                } ${cellHeight(day.kind === "outside", compact)}`}
              >
                <span className="num text-[13px]">{numText}</span>
              </span>
              {/* 연차·공휴일 이름은 블록 밖, 아래에 둔다 */}
              {label && (
                <span className={`absolute inset-x-0 top-[calc(100%+8px)] text-[10px] leading-[1.1] ${day.kind === "leave" || day.kind === "half" ? "font-bold text-white" : "font-normal text-white/80"}`}>
                  {labelLines(label).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
}
