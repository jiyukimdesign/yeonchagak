import { describe, expect, it } from "vitest";
import { icsPath, parseIcsQuery } from "../lib/icsRequest";

const q = (s: string) => parseIcsQuery(new URLSearchParams(s));

describe("일정 파일 요청", () => {
  it("올바른 요청을 연휴 조합으로 바꾼다", () => {
    const plan = q("start=2027-09-11&end=2027-09-19&leave=2027-09-17,2027-09-13");
    expect(plan).toMatchObject({ start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] });
    expect(plan?.why).toBe("연차 2개로 9일 쉬어요");
  });

  it("틀린 요청은 거절한다", () => {
    expect(q("start=2027-09-19&end=2027-09-11")).toBeNull();
    expect(q("start=2027-13-01&end=2027-13-02")).toBeNull();
    expect(q("start=2027-09-11&end=2027-09-19&leave=2027-10-01")).toBeNull();
    expect(q("start=2027-01-01&end=2027-12-31")).toBeNull();
    expect(q("start=abc&end=def")).toBeNull();
  });

  it("주소를 만들고 다시 읽으면 같은 조합이 된다", () => {
    const plan = { id: "p", start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13"], why: "추석 앞뒤로 붙였어요" };
    const url = new URL(icsPath(plan, true), "https://example.com");
    expect(url.searchParams.get("download")).toBe("1");
    expect(parseIcsQuery(url.searchParams)).toMatchObject({ start: plan.start, end: plan.end, leaveDates: plan.leaveDates, why: plan.why });
  });
});
