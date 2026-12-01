import { addDays, planStats, shortDate } from "./calendar";
import type { Plan } from "./types";

export type CalendarTarget = "apple" | "google" | "outlook" | "naver" | "file";

export const CALENDAR_OPTIONS: readonly { target: CalendarTarget; label: string; hint: string }[] = [
  { target: "apple", label: "애플 캘린더", hint: "열면 추가 창이 떠요" },
  { target: "google", label: "구글 캘린더", hint: "새 창에서 열려요" },
  { target: "outlook", label: "아웃룩 캘린더", hint: "새 창에서 열려요" },
  { target: "naver", label: "네이버 캘린더", hint: "파일을 받아 가져오기" },
  { target: "file", label: "파일로 받기 (.ics)", hint: "다른 캘린더 앱용" },
];

function details(plan: Plan): { title: string; body: string } {
  const { totalDays, leaveCount } = planStats(plan);
  const leaveList = plan.leaveDates.map(shortDate).join(", ");
  return {
    title: `연차각 · ${totalDays}일 연휴`,
    body: `연차 ${leaveCount}개 사용 (${leaveList})\n${plan.why}`,
  };
}

/** 구글 캘린더 일정 추가 화면. API 연동이 아니라 값이 채워진 주소로 이동한다. 종일 일정의 끝 날짜는 포함하지 않는 날짜(다음 날)를 쓴다 */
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
