"use client";

import { trackEvent } from "@/lib/analytics";
import { downloadIcs } from "@/lib/ics";
import { buildInviteUrl } from "@/lib/invite";
import type { Plan } from "@/lib/types";

/** 캘린더 담기·초대 링크 복사. 모바일과 웹 화면이 함께 쓴다 */
export function usePlanActions(show: (message: string) => void) {
  const addCalendar = (plan: Plan) => {
    downloadIcs(plan);
    trackEvent("calendar_add");
    show("캘린더 파일을 내려받았어요");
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
