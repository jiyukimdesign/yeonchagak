import { addDays, fmt, planStats, shortDate } from "./calendar";
import { halfNote } from "./calendarLinks";
import type { Plan } from "./types";

const escapeText = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`);
const compact = (iso: string) => iso.replaceAll("-", "");

function vevent(plan: Plan, stamp: string): string[] {
  const { totalDays, leaveCount } = planStats(plan);
  const leaveList = plan.leaveDates.map(shortDate).join(", ");
  const description = `${escapeText(`연차 ${fmt(leaveCount)}개 사용 (${leaveList})${halfNote(plan)}`)}\\n${escapeText(plan.why)}`;
  return [
    "BEGIN:VEVENT",
    `UID:${plan.id}-${compact(plan.start)}@yeonchagak`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(plan.start)}`,
    `DTEND;VALUE=DATE:${compact(addDays(plan.end, 1))}`,
    `SUMMARY:${escapeText(`연차각 · ${fmt(totalDays)}일 연휴`)}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
  ];
}

/** 연휴 하나 또는 여러 개를 일정 파일 하나에 담는다 */
export function buildIcs(plans: Plan | readonly Plan[]): string {
  const list = Array.isArray(plans) ? plans : [plans as Plan];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//yeonchagak//KO",
    "CALSCALE:GREGORIAN",
    ...list.flatMap((p) => vevent(p, stamp)),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** 애플 기기에서는 파일을 바로 열어 "캘린더에 추가" 창을 띄운다. 그 외 브라우저에서는 내려받는다 */
export function openIcs(plan: Plan): void {
  const blob = new Blob([buildIcs(plan)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  window.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function downloadIcs(plan: Plan): void {
  const blob = new Blob([buildIcs(plan)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `yeonchagak-${plan.start}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
