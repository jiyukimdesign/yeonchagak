import * as amplitude from "@amplitude/analytics-browser";

/** 페이지를 연 시각. "시작 후 경과 시간"을 재는 기준이다 */
const startedAt = typeof window === "undefined" ? 0 : Date.now();

export function secondsSinceStart(): number {
  return Math.round((Date.now() - startedAt) / 1000);
}

/**
 * Amplitude로 이벤트를 보낸다. 키가 없으면(로컬, 키 미설정) 아무것도 하지 않는다.
 * 속성에는 숫자와 고정된 선택지 이름만 넣고, 사용자가 직접 쓴 글은 넣지 않는다.
 */
export function track(event: string, properties?: Record<string, string | number | boolean | string[] | number[]>): void {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY) return;
  amplitude.track(event, properties);
}
