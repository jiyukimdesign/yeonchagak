import { describe, expect, it } from "vitest";
import { longDate, planBreakdown } from "../lib/calendar";
import { efficiencyLine, holidayLine } from "../lib/text";

// 2027-04-30(금) ~ 05-16(일): 17일 = 연차 8 + 공휴일 4(5/1 노동절, 5/3 대체, 5/5 어린이날, 5/13 부처님오신날) + 주말 5
const may = {
  start: "2027-04-30",
  end: "2027-05-16",
  leaveDates: ["2027-04-30", "2027-05-04", "2027-05-06", "2027-05-07", "2027-05-10", "2027-05-11", "2027-05-12", "2027-05-14"],
};

describe("연휴 구성", () => {
  it("연차 + 공휴일 + 주말 = 총 일수", () => {
    expect(planBreakdown(may)).toEqual({ leave: 8, holiday: 4, weekend: 5, half: 0, leaveByYear: [], total: 17 });
  });

  it("날짜 제목과 공휴일 부제를 만든다", () => {
    expect(longDate("2027-04-30")).toBe("4월 30일(금)");
    expect(holidayLine(may)).toBe("노동절 · 어린이날 · 부처님오신날 연휴");
    expect(holidayLine(may, ", ")).toBe("노동절, 어린이날, 부처님오신날 연휴");
    expect(holidayLine({ start: "2027-04-03", end: "2027-04-04" })).toBe("주말 연휴");
  });

  it("효율은 소수점 대신 문장으로 쓰고, 2일 미만이면 쓰지 않는다", () => {
    expect(efficiencyLine(may)).toBe("연차 1개당 평균 2일 넘게 쉬어요");
    expect(efficiencyLine({ start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] })).toBe("연차 1개당 평균 4일 넘게 쉬어요");
    expect(efficiencyLine({ start: "2027-09-11", end: "2027-09-12", leaveDates: ["2027-09-11"] })).toBe("연차 1개로 2일 쉬어요");
    expect(efficiencyLine({ start: "2027-04-30", end: "2027-05-01", leaveDates: ["2027-04-30"] })).toBe("연차 1개로 2일 쉬어요");
    expect(efficiencyLine({ start: "2027-05-04", end: "2027-05-04", leaveDates: ["2027-05-04"] })).toBeNull();
  });
});
