import { CONDITION_OPTIONS } from "./conditions";
import { type PlanConditions, toRequest } from "./planConditions";
import { NO_CONDITIONS, recommend } from "./planner";

/** plan_empty 이벤트의 reason 값이기도 하다 */
export type EmptyReason = "avoid_ranges" | "avoid_months" | "style" | "keep_leave" | "leave_low";

export interface EmptyDiagnosis {
  reason: EmptyReason;
  /** 원인 한 줄 */
  line: string;
  /** "{label} 빼고 다시 재기" 버튼. 빼서 해결되는 조건이 없으면 없다 */
  relax?: { label: string; conditions: PlanConditions };
}

const countPlans = (c: PlanConditions): number => {
  const r = toRequest(c);
  return recommend({
    leave: r.leave,
    half: r.half ?? 0,
    chips: r.chips,
    conditions: { ...NO_CONDITIONS, excludeMonths: r.excludeMonths, keepLeave: r.keepLeave, preferMonths: r.preferMonths, avoidRanges: r.avoidRanges ?? [] },
  }).length;
};

/**
 * 추천이 0개일 때 원인을 찾는다. 조건을 하나씩만 빼고 다시 계산해서 연휴가 가장 많이 살아나는 조건을 고른다
 * (같으면 피할 기간 → 피할 달 → 쉬는 방식 → 비상용 연차 순). 어느 조건을 빼도 0개면 연차가 모자란 것이다.
 */
export function diagnoseEmpty(c: PlanConditions): EmptyDiagnosis {
  const keepLabels: string[] = CONDITION_OPTIONS.filter((o) => (o.keepLeave ?? 0) > 0).map((o) => o.label);
  const style = c.style[0];
  const options: { reason: EmptyReason; has: boolean; label: string; line: string; relaxed: PlanConditions }[] = [
    { reason: "avoid_ranges", has: c.avoidRanges.length > 0, label: "피할 기간", line: `피할 기간 ${c.avoidRanges.length}개 때문에 맞는 연휴가 없어요`, relaxed: { ...c, avoidRanges: [] } },
    { reason: "avoid_months", has: c.avoidMonths.length > 0, label: "피할 달", line: `피할 달 ${c.avoidMonths.length}개 때문에 맞는 연휴가 없어요`, relaxed: { ...c, avoidMonths: [] } },
    { reason: "style", has: style !== undefined, label: style ?? "", line: `'${style}' 조건에 맞는 연휴가 없어요`, relaxed: { ...c, style: [] } },
    { reason: "keep_leave", has: c.extras.some((e) => keepLabels.includes(e)), label: "비상용 연차", line: "비상용으로 남긴 연차 때문에 쓸 연차가 부족해요", relaxed: { ...c, extras: c.extras.filter((e) => !keepLabels.includes(e)) } },
  ];
  let best: { option: (typeof options)[number]; plans: number } | null = null;
  for (const option of options) {
    if (!option.has) continue;
    const plans = countPlans(option.relaxed);
    if (plans > 0 && (best === null || plans > best.plans)) best = { option, plans };
  }
  if (best) return { reason: best.option.reason, line: best.option.line, relax: { label: best.option.label, conditions: best.option.relaxed } };
  return { reason: "leave_low", line: `연차 ${c.leave}개로는 맞는 연휴를 만들 수 없어요` };
}
