import type { AvoidRange } from "./avoid";
import { PLAN_COUNT, buildCandidates, compareLongest, pickNonOverlapping, sortByDate, toPlan } from "./planner";
import { commonWhy } from "./text";
import type { Plan } from "./types";

/**
 * 두 사람이 모두 쉬는 연휴. 각자 짠 구간의 교집합은 두 사람 모두에게 유효한 구간이므로,
 * 작은 연차 수와 두 사람의 제외 달을 합쳐 만든 후보와 같다.
 * 연속 3일 이상인 구간만 남기고, 긴 순으로 상위 3개를 보여준다.
 * 이유 문구는 AI 없이 코드가 만든다.
 */
export function commonPlans(
  hostLeave: number,
  hostExclude: readonly number[],
  myLeave: number,
  myExclude: readonly number[],
  /** 초대한 사람이 피하는 기간 */
  avoidRanges: readonly AvoidRange[] = [],
): Plan[] {
  const candidates = buildCandidates(Math.min(hostLeave, myLeave), [...hostExclude, ...myExclude], undefined, avoidRanges);
  candidates.sort(compareLongest);
  const plans = pickNonOverlapping(candidates, PLAN_COUNT).map((c) => ({
    ...toPlan(c),
    why: commonWhy(c),
  }));
  return sortByDate(plans);
}
