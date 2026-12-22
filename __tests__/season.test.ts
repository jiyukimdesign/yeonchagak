import { describe, expect, it } from "vitest";
import { NO_CONDITIONS, recommend } from "../lib/planner";
import { seasonOf } from "../lib/season";

describe("seasonOf", () => {
  it("기간 안 날짜가 가장 많은 계절", () => {
    expect(seasonOf({ start: "2027-09-14", end: "2027-10-11" })).toBe("가을");
    expect(seasonOf({ start: "2027-02-04", end: "2027-03-01" })).toBe("겨울"); // 2월 25일 vs 3월 1일
    expect(seasonOf({ start: "2027-05-28", end: "2027-06-06" })).toBe("여름"); // 5월 4일 vs 6월 6일
  });
});

describe("rank", () => {
  it("최대한 길게는 순위가 일수 순이고 목록은 날짜순으로 나온다", () => {
    const plans = recommend({ leave: 15, half: 0, chips: ["최대한 길게"], conditions: NO_CONDITIONS });
    expect(plans.map((p) => p.rank).sort()).toEqual([1, 2, 3]);
    const byRank = [...plans].sort((a, b) => a.rank! - b.rank!);
    const days = byRank.map((p) => (Date.parse(p.end) - Date.parse(p.start)) / 86_400_000 + 1);
    expect(days).toEqual([...days].sort((a, b) => b - a));
  });
});
