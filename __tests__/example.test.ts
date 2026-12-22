import { describe, expect, it } from "vitest";
import { EXAMPLE, examplePlan } from "../lib/example";
import { planStats } from "../lib/calendar";

describe("B 예시 카드", () => {
  it("예시 조건을 실제 계산에 넣어 만든다", () => {
    const plan = examplePlan();
    expect(plan).toBeDefined();
    expect(plan!.leaveDates.length).toBeLessThanOrEqual(EXAMPLE.leave);
    expect(planStats(plan!).totalDays).toBeGreaterThanOrEqual(3);
  });
});
