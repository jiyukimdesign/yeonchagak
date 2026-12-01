import { describe, expect, it } from "vitest";
import { googleCalendarUrl, outlookCalendarUrl } from "../lib/calendarLinks";
import { buildIcs } from "../lib/ics";
import type { Plan } from "../lib/types";

const plan: Plan = {
  id: "p1",
  start: "2027-09-11",
  end: "2027-09-19",
  leaveDates: ["2027-09-13", "2027-09-17"],
  why: "추석에 연차 2개",
} as Plan;

describe("캘린더 담기 주소", () => {
  it("구글: 종일 일정의 끝 날짜는 다음 날이다", () => {
    const url = new URL(googleCalendarUrl(plan));
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("dates")).toBe("20270911/20270920");
    expect(url.searchParams.get("text")).toContain("9일 연휴");
  });

  it("아웃룩: 종일 일정이고 끝 날짜는 다음 날이다", () => {
    const url = new URL(outlookCalendarUrl(plan));
    expect(url.hostname).toBe("outlook.live.com");
    expect(url.searchParams.get("startdt")).toBe("2027-09-11");
    expect(url.searchParams.get("enddt")).toBe("2027-09-20");
    expect(url.searchParams.get("allday")).toBe("true");
  });

  it("ics: 같은 종일 범위를 쓴다", () => {
    const ics = buildIcs(plan);
    expect(ics).toContain("DTSTART;VALUE=DATE:20270911");
    expect(ics).toContain("DTEND;VALUE=DATE:20270920");
  });
});
