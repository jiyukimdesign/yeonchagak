import { fmt, holidayMonthKey, planStats } from "./calendar";
import { planTitle } from "./text";
import type { Plan } from "./types";

export const EVEN_CHIP = "골고루 쉬기";

/** 골고루 쉬기이고 카드가 2장 이상일 때만 1년 요약 카드를 첫 장에 둔다 */
export function hasYearSummary(chips: readonly string[], plans: readonly Plan[]): boolean {
  return chips.includes(EVEN_CHIP) && plans.length >= 2;
}

export interface YearTrip {
  plan: Plan;
  title: string;
  /** 연휴가 속한 달(1~12). 공휴일 기준이라 2/27~3/2는 3월 */
  month: number;
  leave: number;
  totalDays: number;
}

export interface YearSummary {
  trips: YearTrip[];
  leave: number;
  totalDays: number;
  /** 쓰지 않고 남긴 연차(반차 제외). 남은 연차를 알려 줄 때만 센다 */
  unused: number;
}

/** 모든 수치는 뒤 카드가 쓰는 planStats에서 가져와 카드들의 합과 항상 같다 */
export function summarizeYear(plans: readonly Plan[], leaveTotal = 0): YearSummary {
  const trips = plans.map((plan) => {
    const { leaveCount, totalDays } = planStats(plan);
    return {
      plan,
      title: planTitle(plan),
      month: Number(holidayMonthKey(plan).slice(5, 7)),
      leave: leaveCount,
      totalDays,
    };
  });
  return {
    trips,
    leave: trips.reduce((s, t) => s + t.leave, 0),
    totalDays: trips.reduce((s, t) => s + t.totalDays, 0),
    unused: Math.max(0, leaveTotal - plans.reduce((s, p) => s + p.leaveDates.length, 0)),
  };
}

/** 헤드라인 두 줄. 연차 개수와 연휴 횟수가 같으면 "1년에 N번"으로 말한다 */
export function yearHeadline(summary: Pick<YearSummary, "leave" | "trips">): [string, string] {
  const n = fmt(summary.leave);
  const m = summary.trips.length;
  return summary.leave === m ? [`연차 ${n}개로`, `1년에 ${n}번 쉬어요`] : [`연차 ${n}개를`, `${m}번에 나눠 쉬어요`];
}

/** 1~12월 칸마다 그 달에 쓴 연차. 연휴가 없는 달은 0 */
export function leaveByMonth(summary: Pick<YearSummary, "trips">): number[] {
  const months = Array.from({ length: 12 }, () => 0);
  for (const t of summary.trips) months[t.month - 1] += t.leave;
  return months;
}
