"use client";

import { trackEvent } from "@/lib/analytics";
import { type CalendarTarget, googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendarLinks";
import { downloadIcs, openIcs } from "@/lib/ics";
import { buildInviteUrl } from "@/lib/invite";
import type { Plan } from "@/lib/types";

/** 캘린더 담기·초대 링크 복사. 모바일과 웹 화면이 함께 쓴다 */
export function usePlanActions(show: (message: string) => void) {
  /** 고른 캘린더로 일정을 보낸다. 네이버는 공개된 추가 주소가 없어 파일을 받아 가져오기를 안내한다 */
  const addCalendar = (plan: Plan, target: CalendarTarget) => {
    trackEvent("calendar_add");
    switch (target) {
      case "apple":
        openIcs(plan);
        break;
      case "google":
        window.open(googleCalendarUrl(plan), "_blank", "noopener");
        break;
      case "outlook":
        window.open(outlookCalendarUrl(plan), "_blank", "noopener");
        break;
      case "naver":
        downloadIcs(plan);
        show("파일을 받았어요. 네이버 캘린더에서 가져오기 해 주세요");
        break;
      case "file":
        downloadIcs(plan);
        show("캘린더 파일을 내려받았어요");
        break;
    }
  };

  /** 계산에 쓴 연차 수와 AI가 해석한 제외 달을 링크에 담는다 */
  const copyInvite = async (leave: number, excludeMonths: number[]) => {
    const url = buildInviteUrl(window.location.origin, leave, excludeMonths);
    try {
      await navigator.clipboard.writeText(url);
      trackEvent("invite_copy");
      show("초대 링크를 복사했어요");
    } catch {
      show("링크 복사에 실패했어요");
    }
  };

  return { addCalendar, copyInvite };
}
