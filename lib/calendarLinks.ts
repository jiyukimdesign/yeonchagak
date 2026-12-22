import { addDays, fmt, planStats, shortDate } from "./calendar";
import type { Plan } from "./types";

export type CalendarTarget = "apple" | "google" | "outlook" | "naver" | "file";

export const CALENDAR_OPTIONS: readonly { target: CalendarTarget; label: string; hint: string }[] = [
  { target: "apple", label: "애플 캘린더", hint: "파일을 받아 열기" },
  { target: "google", label: "구글 캘린더", hint: "새 창에서 열려요" },
  { target: "outlook", label: "아웃룩 캘린더", hint: "새 창에서 열려요" },
  { target: "naver", label: "네이버 캘린더", hint: "파일을 받아 가져오기" },
  { target: "file", label: "파일로 받기 (.ics)", hint: "파일만 받기" },
];

/** 반차가 있으면 "반차: 4/30(앞), 5/17(뒤)"처럼 날짜를 알려 준다. 일정 시간은 정하지 않는다 */
export function halfNote(plan: Plan): string {
  const days = plan.halfDates ?? [];
  if (days.length === 0) return "";
  return `\n반차: ${days.map((d) => `${shortDate(d)}(${d < plan.start ? "오후" : "오전"})`).join(", ")}`;
}

/** 캘린더에 담길 일정 제목: "30일 연휴 (연차각)" */
export function eventTitle(plan: Plan): string {
  return details(plan).title;
}

function details(plan: Plan): { title: string; body: string } {
  const { totalDays, leaveCount } = planStats(plan);
  const leaveList = plan.leaveDates.map(shortDate).join(", ");
  return {
    title: `${fmt(totalDays)}일 연휴 (연차각)`,
    body: `연차 ${fmt(leaveCount)}개 사용 (${leaveList})${halfNote(plan)}\n${plan.why}`,
  };
}

/** 구글 캘린더 일정 추가 화면. API 연동이 아니라 값이 채워진 주소로 이동한다. 종일 일정의 끝 날짜는 포함하지 않는 날짜(다음 날)를 쓴다 */
/** 파일을 받는 항목을 고른 뒤 선택창에 남기는 안내. 같은 창에서 열리는 항목(구글·아웃룩)은 없다 */
export const FILE_NOTICES: Partial<Record<CalendarTarget, string>> = {
  apple: "일정 파일을 받았어요. 받은 파일을 열면 캘린더에 추가돼요. 크롬은 내려받기 표시줄에서 파일을 눌러요.",
  naver: "일정 파일을 받았어요. 네이버 캘린더에서 가져오기로 이 파일을 올려 주세요.",
  file: "일정 파일을 받았어요. 쓰는 캘린더 앱에서 이 파일을 열어 주세요.",
};

export function googleCalendarUrl(plan: Plan): string {
  const { title, body } = details(plan);
  const compact = (iso: string) => iso.replaceAll("-", "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compact(plan.start)}/${compact(addDays(plan.end, 1))}`,
    details: body,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** 아웃룩(웹) 일정 추가 화면. 종일 일정의 끝 날짜는 다음 날로 둔다 */
export function outlookCalendarUrl(plan: Plan): string {
  const { title, body } = details(plan);
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: title,
    startdt: plan.start,
    enddt: addDays(plan.end, 1),
    allday: "true",
    body,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params}`;
}
