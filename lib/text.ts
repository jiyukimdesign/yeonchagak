import { addDays, fmt, holidayName, planStats } from "./calendar";
import type { Plan } from "./types";

type Range = Pick<Plan, "start" | "end" | "leaveDates">;

/** 이유 작성이 실패했을 때 쓰는 기본 문구 */
export function defaultWhy(plan: Range): string {
  const { leaveCount, totalDays } = planStats(plan);
  return `연차 ${fmt(leaveCount)}개로 ${fmt(totalDays)}일 쉬어요`;
}

/** 친구 맞추기 카드의 이유 문구. AI 없이 코드가 만든다 */
export function commonWhy(plan: Range): string {
  const { leaveCount, totalDays } = planStats(plan);
  return `둘 다 연차 ${fmt(leaveCount)}개로 ${fmt(totalDays)}일 쉬어요`;
}

/** 대체공휴일에 달력과 이름 목록에서 쓰는 표시 */
export const SUBSTITUTE = "대체";

/** 연휴 구간에 걸린 공휴일 이름 (등장 순서, 중복 제거, 대체공휴일 제외) */
export function holidayNames(plan: Pick<Plan, "start" | "end">): string[] {
  const names: string[] = [];
  for (let d = plan.start; d <= plan.end; d = addDays(d, 1)) {
    const name = holidayName(d);
    // "대체"는 원래 공휴일 옆에 붙는 표시라서 이름 목록에는 넣지 않는다
    if (name && name !== SUBSTITUTE && !names.includes(name)) names.push(name);
  }
  return names;
}

/** 연휴 구간에 걸린 공휴일 이름으로 만든 카드 제목 */
export function planTitle(plan: Pick<Plan, "start" | "end">): string {
  const names = holidayNames(plan);
  if (names.length === 0) return "주말 연휴";
  if (names.length === 1) return `${names[0]} 연휴`;
  if (names.length === 2) return `${names[0]} + ${names[1]} 연휴`;
  return `${names[0]} ~ ${names[names.length - 1]} 연휴`;
}

/** 연차 1개당 쉬는 일수 */
export function efficiency(plan: Range): string {
  const { leaveCount, totalDays } = planStats(plan);
  if (leaveCount === 0) return "연차 없이 쉬어요";
  const perLeave = Math.round((totalDays / leaveCount) * 10) / 10;
  return `연차 1개당 ${perLeave}일`;
}

/** AI 해석 요약(note)이 없거나 너무 길 때 코드가 만드는 요약 */
export function describeConditions(c: {
  excludeMonths: readonly number[];
  keepLeave: number;
  preferMonths: readonly number[];
}): string {
  const months = (list: readonly number[]) => `${list.join(", ")}월`;
  const parts: string[] = [];
  if (c.excludeMonths.length > 0) parts.push(`${months(c.excludeMonths)} 빼고`);
  if (c.keepLeave > 0) parts.push(`${c.keepLeave}개 남겨서`);
  if (c.preferMonths.length > 0) parts.push(`${months(c.preferMonths)} 위주로`);
  return parts.length > 0 ? `${parts.join(", ")} 짰어요` : "";
}

/**
 * 결과 카드의 추천 이유. AI가 쓴 이유가 있으면 그대로 쓰고,
 * 기본 문구("연차 N개로 M일 쉬어요")뿐이면 코드가 연휴 내용으로 만든다.
 * 예) "추석 연휴에 연차 2개를 붙였어요. 1개당 4.5일이에요"
 */
export function planReason(plan: Range & { why: string }): string {
  if (plan.why && plan.why !== defaultWhy(plan)) return plan.why;
  const { leaveCount, totalDays } = planStats(plan);
  const title = planTitle(plan);
  if (leaveCount === 0) return `연차 없이 쉬는 ${title}예요`;
  const perLeave = Math.round((totalDays / leaveCount) * 10) / 10;
  return `${title}에 연차 ${fmt(leaveCount)}개를 붙였어요. 1개당 ${perLeave}일이에요`;
}

/** 화면에 줄여 쓰는 공휴일 이름의 원래 이름 */
const FULL_HOLIDAY_NAME: Record<string, string> = { 부처님: "부처님오신날" };

/** 카드 부제: "노동절 · 어린이날 · 부처님오신날 연휴". 공휴일이 없으면 "주말 연휴". 토스 화면은 sep에 ", "를 넘긴다 */
export function holidayLine(plan: Pick<Plan, "start" | "end">, sep = " · "): string {
  const names = holidayNames(plan).map((n) => FULL_HOLIDAY_NAME[n] ?? n);
  return `${names.length > 0 ? names.join(sep) : "주말"} 연휴`;
}

/** 효율을 소수점 대신 문장으로: "연차 1개당 평균 2일 넘게 쉬어요". 평균 2일 이상일 때만 쓴다. 연차가 1개면 평균이 아니라 "연차 1개로 N일" */
export function efficiencyLine(plan: Range): string | null {
  const { leaveCount, totalDays } = planStats(plan);
  if (leaveCount === 0) return null;
  const ratio = totalDays / leaveCount;
  if (ratio < 2) return null;
  if (leaveCount === 1) return `연차 1개로 ${totalDays}일 쉬어요`;
  return Number.isInteger(ratio) ? `연차 1개당 평균 ${ratio}일 쉬어요` : `연차 1개당 평균 ${Math.floor(ratio)}일 넘게 쉬어요`;
}
