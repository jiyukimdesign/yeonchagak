import { track } from "@vercel/analytics";
import { isTestMode } from "./testMode";

export type AnalyticsEvent = "recalc_click" | "calendar_add" | "invite_copy";

export function trackEvent(name: AnalyticsEvent): void {
  if (isTestMode()) return;
  try {
    track(name);
  } catch {
    // 집계 실패는 화면 동작에 영향을 주지 않는다
  }
}
