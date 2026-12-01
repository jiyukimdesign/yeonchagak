import { describe, expect, it } from "vitest";
import { fmt, planBreakdown, planStats } from "../lib/calendar";
import { parsePlanRequest } from "../lib/api";
import { buildIcs } from "../lib/ics";
import { NO_CONDITIONS, attachHalves, recommend } from "../lib/planner";
import type { Plan } from "../lib/types";

// 2027-09-11(토) ~ 09-19(일) 추석 연휴. 앞 9/10(금), 뒤 9/20(월)은 평일이라 반차를 붙일 수 있다
const chuseok: Plan = { id: "p", start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"], why: "연차 2개로 9일 쉬어요" };

describe("반차", () => {
  it("반차 하나는 연차 0.5개이고 연휴에 0.5일을 더한다", () => {
    const plan = { ...chuseok, halfDates: ["2027-09-10"] };
    expect(planStats(plan)).toEqual({ totalDays: 9.5, leaveCount: 2.5 });
    expect(planBreakdown(plan)).toMatchObject({ half: 0.5, total: 9.5 });
    expect(fmt(9.5)).toBe("9.5");
    expect(fmt(9)).toBe("9");
  });

  it("연휴 앞뒤 평일에 붙이고, 남은 반차가 없으면 더 붙이지 않는다", () => {
    expect(attachHalves([chuseok], 1, [])[0].halfDates).toEqual(["2027-09-10"]);
    expect(attachHalves([chuseok], 2, [])[0].halfDates).toEqual(["2027-09-10", "2027-09-20"]);
    expect(attachHalves([chuseok], 5, [])[0].halfDates).toHaveLength(2);
    expect(attachHalves([chuseok], 0, [])[0].halfDates).toBeUndefined();
  });

  it("제외한 달이나 2027년 밖이면 붙이지 않는다", () => {
    expect(attachHalves([chuseok], 2, [9])[0].halfDates).toBeUndefined();
    const jan: Plan = { id: "j", start: "2027-01-01", end: "2027-01-03", leaveDates: [], why: "x" };
    // 앞날(2026-12-31)은 2027년이 아니라서 뒤날(1/4 월)만 붙는다
    expect(attachHalves([jan], 2, [])[0].halfDates).toEqual(["2027-01-04"]);
  });

  it("기본 문구는 반차가 붙은 값으로 다시 만든다", () => {
    const [plan] = attachHalves([chuseok], 1, []);
    expect(plan.why).toBe("연차 2.5개로 9.5일 쉬어요");
  });

  it("추천 결과에 반차가 연차 합과 별개로 붙는다", () => {
    const plans = recommend({ leave: 8, half: 2, chips: ["최대한 길게"], conditions: NO_CONDITIONS });
    const halves = plans.flatMap((p) => p.halfDates ?? []);
    expect(halves.length).toBe(2);
    expect(new Set(halves).size).toBe(2);
    expect(plans.reduce((a, p) => a + p.leaveDates.length, 0)).toBeLessThanOrEqual(8 * plans.length);
  });

  it("요청의 반차 개수를 0~10으로 보정한다", () => {
    expect(parsePlanRequest({ leave: 8, half: 3, chips: [] })?.half).toBe(3);
    expect(parsePlanRequest({ leave: 8, half: 99, chips: [] })?.half).toBe(10);
    expect(parsePlanRequest({ leave: 8, chips: [] })?.half).toBe(0);
    expect(parsePlanRequest({ leave: 8, half: 1.5, chips: [] })).toBeNull();
  });

  it("일정 파일 설명에 반차 날짜를 적는다", () => {
    const ics = buildIcs({ ...chuseok, halfDates: ["2027-09-10"] });
    expect(ics).toContain("반차: 9/10(오후)");
    expect(ics).toContain("연차각 · 9.5일 연휴");
  });
});
