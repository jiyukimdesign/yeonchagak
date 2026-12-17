import { describe, expect, it } from "vitest";
import { longRange, monthsTitle } from "../lib/calendar";

describe("토스 화면 표기", () => {
  it("결과 달력 월 제목", () => {
    expect(monthsTitle([{ year: 2027, month: 2 }])).toBe("2027년 2월");
    expect(monthsTitle([{ year: 2027, month: 2 }, { year: 2027, month: 3 }])).toBe("2027년 2~3월");
    expect(monthsTitle([{ year: 2027, month: 4 }, { year: 2027, month: 5 }, { year: 2027, month: 6 }])).toBe("2027년 4~6월");
    expect(monthsTitle([{ year: 2027, month: 12 }, { year: 2028, month: 1 }])).toBe("2027년 12월 ~ 2028년 1월");
  });

  it("날짜 범위 구분자: 토스는 ' ~ ', 테트리스 화면은 기본 ' – '", () => {
    expect(longRange("2027-02-04", "2027-03-01", " ~ ")).toBe("2027년 2월 4일(목) ~ 3월 1일(월)");
    expect(longRange("2027-12-30", "2028-01-02", " ~ ")).toBe("2027년 12월 30일(목) ~ 2028년 1월 2일(일)");
    expect(longRange("2027-02-04", "2027-03-01")).toBe("2027년 2월 4일(목) – 3월 1일(월)");
  });
});
