import holidaysData from "./holidays.json";
import type { Plan } from "./types";

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;

const DAY_MS = 86_400_000;

const holidayByDate = new Map<string, string>(
  holidaysData.map((h) => [h.date, h.name] as [string, string]),
);

const pad = (n: number) => String(n).padStart(2, "0");

export function parseDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number): string {
  return toISO(new Date(parseDate(iso).getTime() + n * DAY_MS));
}

export function diffDays(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
}

export function weekday(iso: string): number {
  return parseDate(iso).getUTCDay();
}

export function shortDate(iso: string): string {
  const d = parseDate(iso);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

/** "4월 30일(금)" */
export function longDate(iso: string): string {
  const d = parseDate(iso);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEKDAYS[weekday(iso)]})`;
}

/** "2027년 4월 30일(금) – 5월 16일(일)". 해가 바뀌면 끝 날짜에도 해를 붙인다. 토스 화면은 sep에 " ~ "를 넘긴다 */
export function longRange(start: string, end: string, sep = " – "): string {
  const endYear = end.slice(0, 4) !== start.slice(0, 4) ? `${end.slice(0, 4)}년 ` : "";
  return `${start.slice(0, 4)}년 ${longDate(start)}${sep}${endYear}${longDate(end)}`;
}

/** 결과 달력의 월 제목: "2027년 2월", "2027년 2~3월", 해가 바뀌면 "2027년 12월 ~ 2028년 1월" */
export function monthsTitle(months: readonly { year: number; month: number }[]): string {
  const first = months[0];
  const last = months[months.length - 1];
  if (!first || !last || months.length === 1) return first ? `${first.year}년 ${first.month}월` : "";
  if (first.year === last.year) return `${first.year}년 ${first.month}~${last.month}월`;
  return `${first.year}년 ${first.month}월 ~ ${last.year}년 ${last.month}월`;
}

export function labelDate(iso: string): string {
  return `${shortDate(iso)}(${WEEKDAYS[weekday(iso)]})`;
}

export function holidayName(iso: string): string | undefined {
  return holidayByDate.get(iso);
}

/** 연휴 구간에서 처음 나오는 공휴일(대체공휴일 포함). 없으면 undefined */
export function firstHoliday(range: { start: string; end: string }): string | undefined {
  for (let d = range.start; d <= range.end; d = addDays(d, 1)) {
    if (holidayByDate.has(d)) return d;
  }
  return undefined;
}

/** 연휴가 속한 달(YYYY-MM). 공휴일이 있으면 그 공휴일의 달이라 2/27~3/2는 삼일절이 있는 3월이다. 공휴일이 없으면 시작일의 달 */
export function holidayMonthKey(range: { start: string; end: string }): string {
  return (firstHoliday(range) ?? range.start).slice(0, 7);
}

/** 주말이거나 공휴일이면 쉬는 날 */
export function isOffDay(iso: string): boolean {
  const w = weekday(iso);
  return w === 0 || w === 6 || holidayByDate.has(iso);
}

export function monthOf(iso: string): number {
  return Number(iso.slice(5, 7));
}

export type DayKind = "leave" | "half" | "holiday" | "weekend" | "outside";

export interface StripDay {
  date: string;
  kind: DayKind;
  name?: string;
}

export function classifyDay(
  iso: string,
  leaveDates: ReadonlySet<string>,
  inRange: boolean,
  halfDates: ReadonlySet<string> = new Set(),
): StripDay {
  if (halfDates.has(iso)) return { date: iso, kind: "half", name: "반차" };
  if (!inRange) return { date: iso, kind: "outside" };
  if (leaveDates.has(iso)) return { date: iso, kind: "leave", name: "연차" };
  const holiday = holidayByDate.get(iso);
  if (holiday) return { date: iso, kind: "holiday", name: holiday };
  const w = weekday(iso);
  if (w === 0 || w === 6) return { date: iso, kind: "weekend", name: "주말" };
  return { date: iso, kind: "outside" };
}

/** 반차 하나는 연차 0.5개이고, 연휴에 0.5일을 더한다 */
export const HALF_DAY = 0.5;

/** 0.5 단위 숫자를 화면에 쓸 글자로: 8 → "8", 8.5 → "8.5" */
export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function planStats(plan: Pick<Plan, "start" | "end" | "leaveDates" | "halfDates">) {
  const half = plan.halfDates?.length ?? 0;
  return {
    totalDays: diffDays(plan.start, plan.end) + 1 + half * HALF_DAY,
    leaveCount: plan.leaveDates.length + half * HALF_DAY,
  };
}

/** 연휴가 어떻게 만들어졌는지: 연차 + 공휴일 + 주말 = 총 일수 (달력 블록 색과 같은 구분) */
export function planBreakdown(plan: Pick<Plan, "start" | "end" | "leaveDates" | "halfDates">) {
  const leave = new Set(plan.leaveDates);
  const counts = { leave: 0, holiday: 0, weekend: 0 };
  for (let d = plan.start; d <= plan.end; d = addDays(d, 1)) {
    const { kind } = classifyDay(d, leave, true);
    if (kind === "leave" || kind === "holiday" || kind === "weekend") counts[kind] += 1;
  }
  const half = (plan.halfDates?.length ?? 0) * HALF_DAY;
  // 연휴가 두 해에 걸치면 연차를 해별로 나눈다. 연차는 해마다 초기화되기 때문이다
  const leaveByYear: { year: number; n: number }[] = [];
  if (plan.start.slice(0, 4) !== plan.end.slice(0, 4)) {
    for (const d of [...leave].sort()) {
      const year = Number(d.slice(0, 4));
      const row = leaveByYear.find((r) => r.year === year);
      if (row) row.n += 1;
      else leaveByYear.push({ year, n: 1 });
    }
  }
  return { ...counts, half, leaveByYear, total: diffDays(plan.start, plan.end) + 1 + half };
}

export function monthsBetween(start: string, end: string): { year: number; month: number }[] {
  const s = parseDate(start);
  const e = parseDate(end);
  const endYear = e.getUTCFullYear();
  const endMonth = e.getUTCMonth() + 1;
  const months: { year: number; month: number }[] = [];
  let year = s.getUTCFullYear();
  let month = s.getUTCMonth() + 1;
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push({ year, month });
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

/** 일요일 시작 달력 격자. 앞쪽 빈 칸은 null */
export function monthCells(year: number, month: number): (string | null)[] {
  const first = `${year}-${pad(month)}-01`;
  const lead = weekday(first);
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: count }, (_, i) => `${year}-${pad(month)}-${pad(i + 1)}`),
  ];
}
