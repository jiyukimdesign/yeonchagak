import { addDays, fmt, holidayName, planStats } from "./calendar";
import type { Plan } from "./types";

/** 헤드라인 한 조각. hl이 true면 강조색으로 쓴다 */
export interface HeadlinePart {
  text: string;
  hl?: boolean;
}

const MAJOR_HOLIDAYS = ["설날", "추석"] as const;

/** 연휴에 걸친 큰 명절 이름 (설날, 추석). 없으면 undefined */
function majorHoliday(plan: Pick<Plan, "start" | "end">): string | undefined {
  for (let d = plan.start; d <= plan.end; d = addDays(d, 1)) {
    const name = holidayName(d);
    if (name && (MAJOR_HOLIDAYS as readonly string[]).includes(name)) return name;
  }
  return undefined;
}

type HeadlinePlan = Pick<Plan, "start" | "end" | "leaveDates">;

/** 가장 길게 쉬는 조합 (같으면 연차를 덜 쓰는 쪽) */
function longestPlan(plans: readonly HeadlinePlan[]): HeadlinePlan {
  return plans.reduce((best, plan) => {
    const a = planStats(best);
    const b = planStats(plan);
    return b.totalDays > a.totalDays || (b.totalDays === a.totalDays && b.leaveCount < a.leaveCount) ? plan : best;
  });
}

/**
 * 결과 화면 헤드라인. 코드가 조건(칩, 연차 수, 연휴 내용)에 따라 문구를 고른다. AI는 쓰지 않는다.
 * 카드마다 쉬는 날 수가 달라서, 조합이 여러 개고 길이가 다르면 "최대 N일"로 쓴다.
 * 우선순위: 연차 0개 > 골고루 쉬기(조합 전체를 한 묶음으로) > 연차 아끼기 > 주말 붙이기 > 명절이 낀 연휴 > 기본
 */
export function buildHeadline(plans: readonly HeadlinePlan[], chips: readonly string[]): HeadlinePart[] {
  if (plans.length === 0) return [];
  const best = longestPlan(plans);
  const { leaveCount, totalDays } = planStats(best);
  const varies = plans.some((p) => planStats(p).totalDays !== totalDays);
  const leave = `${fmt(leaveCount)}개`;
  const days = `${fmt(totalDays)}일`;
  const max = varies ? "최대 " : "";

  if (leaveCount === 0) {
    return [{ text: `연차 없이도 ${max}` }, { text: days, hl: true }, { text: " 쉬어요" }];
  }
  if (chips.includes("골고루 쉬기")) {
    // 조합 전체를 한 묶음으로 말한다: 연차 합계, 쉬는 횟수, 총 일수
    const sum = plans.reduce(
      (acc, p) => {
        const s = planStats(p);
        return { leave: acc.leave + s.leaveCount, days: acc.days + s.totalDays };
      },
      { leave: 0, days: 0 },
    );
    if (plans.length === 1) {
      return [{ text: "연차 " }, { text: `${fmt(sum.leave)}개`, hl: true }, { text: "로 짧게 " }, { text: `${fmt(sum.days)}일`, hl: true }, { text: " 쉬어요" }];
    }
    return [
      { text: "연차 " },
      { text: `${fmt(sum.leave)}개`, hl: true },
      { text: "로 " },
      { text: plans.length >= 12 ? "매달" : `${plans.length}번`, hl: true },
      { text: ", 총 " },
      { text: `${fmt(sum.days)}일`, hl: true },
      { text: " 쉬어요" },
    ];
  }
  if (chips.includes("연차 아끼기")) {
    return [{ text: `연차 아껴도 ${max}` }, { text: days, hl: true }, { text: " 쉬어요" }];
  }
  if (chips.includes("주말 붙이기")) {
    return [{ text: `주말 붙여서 ${max}` }, { text: days, hl: true }, { text: " 쭉 쉬어요" }];
  }
  const holiday = majorHoliday(best);
  if (holiday) {
    return [{ text: `${holiday} 끼고 연차 ` }, { text: leave, hl: true }, { text: `로 ${max}` }, { text: days, hl: true }, { text: " 쉬어요" }];
  }
  return [
    { text: "연차 " },
    { text: leave, hl: true },
    { text: `로 ${max}` },
    { text: days, hl: true },
    { text: totalDays >= 10 ? " 쭉 쉬어요" : " 쉬어요" },
  ];
}
