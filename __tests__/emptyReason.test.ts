import { describe, expect, it } from "vitest";
import { diagnoseEmpty } from "../lib/emptyReason";
import { DEFAULT_CONDITIONS, type PlanConditions } from "../lib/planConditions";
import { NO_CONDITIONS, recommend } from "../lib/planner";
import { toRequest } from "../lib/planConditions";

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const base: PlanConditions = { ...DEFAULT_CONDITIONS, leave: 8 };

const planCount = (c: PlanConditions) => {
  const r = toRequest(c);
  return recommend({ leave: r.leave, half: r.half ?? 0, chips: r.chips, conditions: { ...NO_CONDITIONS, excludeMonths: r.excludeMonths, keepLeave: r.keepLeave, preferMonths: r.preferMonths, avoidRanges: r.avoidRanges ?? [] } }).length;
};

describe("추천 0개 원인", () => {
  it("피할 달을 모두 고르면 피할 달이 원인이고, 빼면 결과가 나온다", () => {
    const c = { ...base, style: ["연차 아끼기"], avoidMonths: ALL_MONTHS };
    expect(planCount(c)).toBe(0);
    const d = diagnoseEmpty(c);
    expect(d.reason).toBe("avoid_months");
    expect(d.line).toBe("피할 달 12개 때문에 맞는 연휴가 없어요");
    expect(d.relax?.label).toBe("피할 달");
    expect(planCount(d.relax!.conditions)).toBeGreaterThan(0);
  });

  it("피할 기간이 전부를 덮으면 피할 기간이 원인이다", () => {
    const c = { ...base, avoidRanges: [{ start: "2027-01-01", end: "2027-12-31" }, { start: "2028-01-01", end: "2028-06-30" }, { start: "2028-07-01", end: "2028-12-31" }] };
    const d = diagnoseEmpty(c);
    expect(d.reason).toBe("avoid_ranges");
    expect(d.relax?.conditions.avoidRanges).toEqual([]);
    expect(planCount(d.relax!.conditions)).toBeGreaterThan(0);
  });

  it("연차 0개로 연차를 써야 하는 방식을 고르면 쉬는 방식이 원인이고 방식만 뺀다", () => {
    const c = { ...base, leave: 0, style: ["골고루 쉬기"] };
    expect(planCount(c)).toBe(0);
    const d = diagnoseEmpty(c);
    expect(d.reason).toBe("style");
    expect(d.relax?.label).toBe("골고루 쉬기");
    expect(d.relax?.conditions.style).toEqual([]);
    expect(d.relax?.conditions.leave).toBe(0);
  });

  it("조건을 하나씩 빼서 연휴가 가장 많이 살아나는 조건을 고른다", () => {
    // 달 12개와 방식 둘 다 원인이지만, 달을 빼면 방식과 상관없이 결과가 나온다
    const c = { ...base, style: ["골고루 쉬기"], avoidMonths: ALL_MONTHS };
    const d = diagnoseEmpty(c);
    expect(planCount(d.relax!.conditions)).toBeGreaterThan(0);
  });
});
