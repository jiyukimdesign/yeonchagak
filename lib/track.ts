import * as amplitude from "@amplitude/analytics-browser";
import { isTestMode } from "./testMode";

/** 페이지를 연 시각. "시작 후 경과 시간"을 재는 기준이다 */
const startedAt = typeof window === "undefined" ? 0 : Date.now();

export function secondsSinceStart(): number {
  return Math.round((Date.now() - startedAt) / 1000);
}

/**
 * Amplitude로 이벤트를 보낸다. 키가 없으면(로컬, 키 미설정) 아무것도 하지 않는다.
 * 속성에는 숫자와 고정된 선택지 이름만 넣는다. 사용자가 직접 쓴 글은 넣지 않는데, 피드백 시트의 한 줄 의견(300자까지)만 예외다.
 */
export function track(event: string, properties?: Record<string, string | number | boolean | string[] | number[]>): void {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY || isTestMode()) return;
  amplitude.track(event, properties);
}

/**
 * 쌓여 있는 이벤트를 지금 보내고, 최대 maxMs까지만 기다린다.
 * 페이지를 이동하기 직전에 부르면 이동하는 순간 이벤트가 사라지는 것을 막는다.
 * 키가 없거나 전송이 늦어도 maxMs 뒤에는 그냥 진행한다.
 */
export async function flushTracking(maxMs = 400): Promise<void> {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY || isTestMode()) return;
  await Promise.race([amplitude.flush().promise, new Promise<void>((resolve) => setTimeout(resolve, maxMs))]);
}
