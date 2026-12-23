"use client";

import type { AvoidRange } from "@/lib/avoid";
import { trackEvent } from "@/lib/analytics";
import { type CalendarTarget, FILE_NOTICES, googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendarLinks";
import { icsPath, icsPlansPath } from "@/lib/icsRequest";
import { shareToKakao } from "@/lib/kakao";
import { flushTracking, secondsSinceStart, track } from "@/lib/track";
import { buildInviteUrl } from "@/lib/invite";
import { errorText, ICS_SAVED_NOTICE, IS_TOSS, saveIcs, shareInvite } from "@/lib/toss";
import type { Plan } from "@/lib/types";

/** 캘린더 담기·초대 링크 복사. 모바일과 웹 화면이 함께 쓴다 */
export function usePlanActions(
  show: (message: string, detail?: string) => void,
  /** 시안 화면용. invitePath: 초대 링크 경로, silent: 통계 이벤트를 보내지 않는다 */
  { invitePath, silent = false }: { invitePath?: string; silent?: boolean } = {},
) {
  const count: typeof trackEvent = (name) => {
    if (!silent) trackEvent(name);
  };
  const log: typeof track = (...args) => {
    if (!silent) track(...args);
  };
  /** 같은 창에서 이동하기 전에 쌓인 Amplitude 이벤트를 먼저 보낸다(최대 0.4초). 안 그러면 이동하는 순간 calendar_add가 사라질 수 있다 */
  const navigateAfterFlush = (url: string) => {
    void flushTracking().then(() => {
      window.location.href = url;
    });
  };

  /** 토스 안: 일정 파일을 SDK로 저장하고 성공·실패를 토스트로 알린다 */
  const saveIcsInToss = (plans: readonly Plan[]) => {
    void saveIcs(plans).then(
      () => show(ICS_SAVED_NOTICE),
      (e) => show(`저장하지 못했어요 (${errorText(e)})`),
    );
  };

  /** 토스 아이폰 안내 시트의 "파일 저장하기". 저장하면 true. 성공·실패 토스트는 여기서 띄운다 */
  const saveIosFile = async (plan: Plan, cardIndex = 0): Promise<boolean> => {
    try {
      await saveIcs([plan]);
    } catch {
      show("저장하지 못했어요. 다시 시도해 주세요");
      return false;
    }
    count("calendar_add");
    log("calendar_add", { target: "ios_file", card_index: cardIndex + 1, seconds_since_start: secondsSinceStart() });
    show("파일을 저장했어요", "파일 앱에서 열고 ‘캘린더에 추가’를 눌러요");
    return true;
  };

  /** 고른 캘린더로 일정을 보낸다. 네이버는 공개된 추가 주소가 없어 파일을 받아 가져오기를 안내한다 */
  /** 선택창에 남길 안내 문구를 돌려준다. 없으면 선택창을 바로 닫는다 */
  const addCalendar = (plan: Plan, target: CalendarTarget, cardIndex = 0): string | undefined => {
    count("calendar_add");
    // Amplitude: 어떤 캘린더를, 몇 번째 카드를, 시작 후 몇 초에 담았는지
    log("calendar_add", { target, card_index: cardIndex + 1, seconds_since_start: secondsSinceStart() });
    switch (target) {
      case "apple":
        if (IS_TOSS) {
          saveIcsInToss([plan]);
          return undefined;
        }
        // 서버가 text/calendar로 내려 주는 주소로 이동하면 아이폰·맥 사파리가 "캘린더에 추가" 창을 띄운다
        navigateAfterFlush(icsPath(plan, false));
        // 아이폰 사파리는 "캘린더에 추가" 창이 바로 떠서 안내가 필요 없다
        return /iPhone|iPad|iPod/.test(navigator.userAgent) ? undefined : FILE_NOTICES.apple;
      case "google":
        window.open(googleCalendarUrl(plan), "_blank", "noopener");
        break;
      case "outlook":
        window.open(outlookCalendarUrl(plan), "_blank", "noopener");
        break;
      case "naver":
        if (IS_TOSS) {
          saveIcsInToss([plan]);
          return undefined;
        }
        navigateAfterFlush(icsPath(plan, true));
        return FILE_NOTICES.naver;
      case "file":
        if (IS_TOSS) {
          saveIcsInToss([plan]);
          return undefined;
        }
        navigateAfterFlush(icsPath(plan, true));
        return FILE_NOTICES.file;
    }
  };

  /** 1년 요약 카드: 연휴 전체를 일정 파일 하나(이벤트 여러 개)로 담는다. 캘린더 종류는 묻지 않고 파일로 받는다 */
  const addAllCalendar = (plans: readonly Plan[]) => {
    count("calendar_add");
    log("calendar_add", { target: "file", bulk: true, events_count: plans.length, seconds_since_start: secondsSinceStart() });
    if (IS_TOSS) {
      saveIcsInToss(plans);
      return;
    }
    const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent);
    navigateAfterFlush(icsPlansPath(plans, !iPhone));
    if (!iPhone) show("일정 파일을 받았어요. 파일을 열면 연휴 전체가 캘린더에 추가돼요");
  };

  /**
   * 초대 링크를 보낸다. 계산에 쓴 연차 수와 AI가 해석한 제외 달을 링크에 담는다.
   * 폰처럼 손가락으로 쓰는 기기에서는 카카오톡 친구 선택창을 연다. 카카오 SDK를 못 쓰면
   * 기기 공유창을 열고, 공유창이 없거나 PC면 링크를 복사한다.
   */
  const copyInvite = async (leave: number, excludeMonths: number[], avoidRanges: AvoidRange[] = []) => {
    const url = buildInviteUrl(window.location.origin, leave, excludeMonths, invitePath, avoidRanges);
    const message = `상대방은 연차가 ${leave}개 있네요. 같이 쉬는 날을 맞춰봐요!`;
    if (IS_TOSS) {
      try {
        await shareInvite(message, leave, excludeMonths, avoidRanges);
        count("invite_copy");
        log("invite_funnel", { stage: "shared" });
      } catch (e) {
        show(`공유하지 못했어요 (${errorText(e)})`);
      }
      return;
    }
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch && shareToKakao(message, url)) {
      count("invite_copy");
      log("invite_funnel", { stage: "shared" });
      return;
    }
    if (isTouch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "연차각 | 같이 쉬는 날 찾기", text: `${message} ${url}` });
        count("invite_copy");
        log("invite_funnel", { stage: "shared" });
        return;
      } catch (error) {
        // 사용자가 공유창을 닫은 경우는 조용히 끝낸다. 그 밖의 실패는 링크 복사로 넘어간다
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      count("invite_copy");
      log("invite_funnel", { stage: "copied" });
      show("초대 링크를 복사했어요");
    } catch {
      show("링크 복사에 실패했어요");
    }
  };

  return { addCalendar, addAllCalendar, copyInvite, saveIosFile };
}
