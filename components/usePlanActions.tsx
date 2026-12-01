"use client";

import { trackEvent } from "@/lib/analytics";
import { type CalendarTarget, googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendarLinks";
import { icsPath } from "@/lib/icsRequest";
import { flushTracking, secondsSinceStart, track } from "@/lib/track";
import { buildInviteUrl } from "@/lib/invite";
import type { Plan } from "@/lib/types";

/** 캘린더 담기·초대 링크 복사. 모바일과 웹 화면이 함께 쓴다 */
export function usePlanActions(show: (message: string) => void) {
  /** 같은 창에서 이동하기 전에 쌓인 Amplitude 이벤트를 먼저 보낸다(최대 0.4초). 안 그러면 이동하는 순간 calendar_add가 사라질 수 있다 */
  const navigateAfterFlush = (url: string) => {
    void flushTracking().then(() => {
      window.location.href = url;
    });
  };

  /** 고른 캘린더로 일정을 보낸다. 네이버는 공개된 추가 주소가 없어 파일을 받아 가져오기를 안내한다 */
  const addCalendar = (plan: Plan, target: CalendarTarget, cardIndex = 0) => {
    trackEvent("calendar_add");
    // Amplitude: 어떤 캘린더를, 몇 번째 카드를, 시작 후 몇 초에 담았는지
    track("calendar_add", { target, card_index: cardIndex + 1, seconds_since_start: secondsSinceStart() });
    switch (target) {
      case "apple":
        // 서버가 text/calendar로 내려 주는 주소로 이동하면 아이폰·맥 사파리가 "캘린더에 추가" 창을 띄운다
        navigateAfterFlush(icsPath(plan, false));
        break;
      case "google":
        window.open(googleCalendarUrl(plan), "_blank", "noopener");
        break;
      case "outlook":
        window.open(outlookCalendarUrl(plan), "_blank", "noopener");
        break;
      case "naver":
        navigateAfterFlush(icsPath(plan, true));
        show("파일을 받았어요. 네이버 캘린더에서 가져오기 해 주세요");
        break;
      case "file":
        navigateAfterFlush(icsPath(plan, true));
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
      track("invite_funnel", { stage: "copied" });
      show("초대 링크를 복사했어요");
    } catch {
      show("링크 복사에 실패했어요");
    }
  };

  return { addCalendar, copyInvite };
}
