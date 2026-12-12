import { describe, expect, it } from "vitest";
import { planStats } from "../lib/calendar";
import { recommend } from "../lib/planner";
import { hasYearSummary, leaveByMonth, summarizeYear, yearHeadline } from "../lib/yearSummary";

describe("1년 요약", () => {
  const plans = recommend({ leave: 12, half: 2, chips: ["골고루 쉬기"], conditions: { excludeMonths: [], keepLeave: 0, preferMonths: [], note: "" } });

  it("연차 합과 총 일수가 카드들의 합과 같다", () => {
    expect(plans.length).toBeGreaterThan(1);
    const s = summarizeYear(plans);
    expect(s.leave).toBe(plans.reduce((n, p) => n + planStats(p).leaveCount, 0));
    expect(s.totalDays).toBe(plans.reduce((n, p) => n + planStats(p).totalDays, 0));
    expect(leaveByMonth(s).reduce((a, b) => a + b, 0)).toBe(s.leave);
  });

  it("골고루 쉬기일 때만 요약 카드를 둔다", () => {
    expect(hasYearSummary(["골고루 쉬기"], plans)).toBe(true);
    expect(hasYearSummary(["최대한 길게"], plans)).toBe(false);
    expect(hasYearSummary(["골고루 쉬기"], plans.slice(0, 1))).toBe(false);
  });

  it("날짜순으로 놓는다", () => {
    expect(plans.map((p) => p.start)).toEqual([...plans.map((p) => p.start)].sort());
  });

  it("골고루 쉬기는 한 해 안에서만 추천한다", () => {
    expect(new Set(plans.flatMap((p) => [p.start.slice(0, 4), p.end.slice(0, 4)]))).toEqual(new Set(["2027"]));
  });

  it("헤드라인: 연차 수와 연휴 수가 같으면 1년에 N번", () => {
    const trip = { plan: plans[0], title: "", month: 1, leave: 1, totalDays: 4 };
    expect(yearHeadline({ leave: 2, trips: [trip, trip] })).toEqual(["연차 2개로", "1년에 2번 쉬어요"]);
    expect(yearHeadline({ leave: 10.5, trips: [trip, trip] })).toEqual(["연차 10.5개를", "2번에 나눠 쉬어요"]);
    expect(yearHeadline({ leave: 8, trips: [trip, trip] })).toEqual(["연차 8개를", "2번에 나눠 쉬어요"]);
  });

  it("남긴 연차를 센다", () => {
    const used = plans.reduce((n, p) => n + p.leaveDates.length, 0);
    expect(summarizeYear(plans, used + 3).unused).toBe(3);
    expect(summarizeYear(plans, used).unused).toBe(0);
  });
});
