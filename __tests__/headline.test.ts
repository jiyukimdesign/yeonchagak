import { describe, expect, it } from "vitest";
import { buildHeadline } from "../lib/headline";

const text = (parts: { text: string }[]) => parts.map((p) => p.text).join("");

// 2027-09-11(토) ~ 09-19(일): 추석 연휴 9일, 연차 2개
const chuseok = { start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] };
// 2027-04-30 ~ 05-16: 17일, 연차 8개 (명절 없음)
const may = {
  start: "2027-04-30",
  end: "2027-05-16",
  leaveDates: ["2027-04-30", "2027-05-04", "2027-05-06", "2027-05-07", "2027-05-10", "2027-05-11", "2027-05-12", "2027-05-14"],
};
// 2027-05-01(토) ~ 05-05(수): 5일, 연차 1개 (5/4)
const short = { start: "2027-05-01", end: "2027-05-05", leaveDates: ["2027-05-04"] };

describe("결과 헤드라인", () => {
  it("조합마다 일수가 다르면 '최대 N일'로 쓰고 가장 긴 조합 기준이다", () => {
    const parts = buildHeadline([short, may, chuseok], ["최대한 길게"]);
    expect(text(parts)).toBe("연차 8개로 최대 17일 쭉 쉬어요");
    expect(parts.filter((p) => p.hl).map((p) => p.text)).toEqual(["8개", "17일"]);
  });

  it("조합이 하나거나 일수가 모두 같으면 '최대'를 쓰지 않는다", () => {
    expect(text(buildHeadline([may], ["최대한 길게"]))).toBe("연차 8개로 17일 쭉 쉬어요");
  });

  it("명절이 낀 연휴는 명절 이름을 쓴다", () => {
    expect(text(buildHeadline([chuseok, short], ["최대한 길게"]))).toBe("추석 끼고 연차 2개로 최대 9일 쉬어요");
  });

  it("칩에 따라 문구가 달라진다", () => {
    const plans = [short, may];
    expect(text(buildHeadline(plans, ["연차 아끼기"]))).toBe("연차 아껴도 최대 17일 쉬어요");
    // 연차 1 + 8개, 5일 + 17일 → 조합 전체를 한 묶음으로 말한다
    expect(text(buildHeadline(plans, ["골고루 쉬기"]))).toBe("연차 9개로 2번, 총 22일 쉬어요");
    expect(buildHeadline(plans, ["골고루 쉬기"]).filter((p) => p.hl).map((p) => p.text)).toEqual(["9개", "2번", "22일"]);
    expect(text(buildHeadline([may], ["골고루 쉬기"]))).toBe("연차 8개로 짧게 17일 쉬어요");
    expect(text(buildHeadline(plans, ["주말 붙이기"]))).toBe("주말 붙여서 최대 17일 쭉 쉬어요");
  });

  it("골고루 쉬기로 12달 모두 쉬면 '매달'이라고 쓴다", () => {
    const plans = Array.from({ length: 12 }, () => short);
    expect(text(buildHeadline(plans, ["골고루 쉬기"]))).toBe("연차 12개로 매달, 총 60일 쉬어요");
  });

  it("골고루 쉬기는 연차 아끼기보다 먼저 쓴다", () => {
    expect(text(buildHeadline([short, may], ["연차 아끼기", "골고루 쉬기"]))).toBe("연차 9개로 2번, 총 22일 쉬어요");
  });

  it("칩이 여러 개면 우선순위가 높은 문구를 쓴다", () => {
    expect(text(buildHeadline([short, may], ["주말 붙이기", "연차 아끼기"]))).toBe("연차 아껴도 최대 17일 쉬어요");
  });

  it("연차 0개는 연차 없이도 쉰다고 쓴다", () => {
    const holidayOnly = { start: "2027-03-01", end: "2027-03-01", leaveDates: [] };
    expect(text(buildHeadline([holidayOnly], ["연차 아끼기"]))).toBe("연차 없이도 1일 쉬어요");
  });
});
