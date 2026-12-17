import { describe, expect, it } from "vitest";
import { holidayName } from "../lib/calendar";
import { defaultWhy, holidayNames, planReason } from "../lib/text";

// 2027-09-11(토) ~ 09-19(일): 추석 연휴 9일, 연차 2개
const chuseok = { start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] };
const holidayOnly = { start: "2027-03-01", end: "2027-03-01", leaveDates: [] as string[] };

describe("추천 이유", () => {
  it("AI가 쓴 이유가 있으면 그대로 쓴다", () => {
    expect(planReason({ ...chuseok, why: "추석 앞뒤로 연차를 붙였어요" })).toBe("추석 앞뒤로 연차를 붙였어요");
  });

  it("기본 문구뿐이면 연휴 내용으로 코드가 만든다", () => {
    expect(planReason({ ...chuseok, why: defaultWhy(chuseok) })).toBe("추석 연휴에 연차 2개를 붙였어요. 1개당 4.5일이에요");
  });

  it("연차가 0개면 연차 없이 쉰다고 쓴다", () => {
    expect(planReason({ ...holidayOnly, why: defaultWhy(holidayOnly) })).toBe("연차 없이 쉬는 삼일절 연휴예요");
  });

  it("대체공휴일은 '대체'로 표시하고 이름 목록에는 넣지 않는다", () => {
    // 2027-05-01(토) 노동절은 토요일이라 5/3(월)이 대체공휴일이다
    expect(holidayName("2027-05-01")).toBe("노동절");
    expect(holidayName("2027-05-03")).toBe("대체");
    expect(holidayNames({ start: "2027-05-01", end: "2027-05-05" })).toEqual(["노동절", "어린이날"]);
  });
});
