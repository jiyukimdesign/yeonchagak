import { track } from "@vercel/analytics";
import { isTestMode } from "./testMode";
import { IS_TOSS } from "./toss";

export type AnalyticsEvent = "recalc_click" | "calendar_add" | "invite_copy";

export function trackEvent(name: AnalyticsEvent): void {
  // 토스 번들에는 Vercel 집계 스크립트가 없다
  if (isTestMode() || IS_TOSS) return;
  try {
    track(name);
  } catch {
    // 집계 실패는 화면 동작에 영향을 주지 않는다
  }
}
