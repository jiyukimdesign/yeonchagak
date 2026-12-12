import { describe, expect, it } from "vitest";
import { planBreakdown } from "../lib/calendar";

describe("planBreakdown leaveByYear", () => {
  it("해를 넘기면 연차를 해별로 나눈다", () => {
    const b = planBreakdown({ start: "2027-12-30", end: "2028-01-03", leaveDates: ["2027-12-30", "2027-12-31", "2028-01-03"] });
    expect(b.leaveByYear).toEqual([{ year: 2027, n: 2 }, { year: 2028, n: 1 }]);
  });
  it("한 해 안이면 비워 둔다", () => {
    expect(planBreakdown({ start: "2027-05-01", end: "2027-05-05", leaveDates: [] }).leaveByYear).toEqual([]);
  });
});
