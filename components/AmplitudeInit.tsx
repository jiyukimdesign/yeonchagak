"use client";

import * as amplitude from "@amplitude/analytics-browser";
import { useEffect } from "react";
import { getVariant } from "@/lib/ab";
import { isTestMode } from "@/lib/testMode";
import { IS_TOSS } from "@/lib/toss";

/**
 * Amplitude 초기화. 브라우저에서만 한 번 실행한다.
 * autocapture: 페이지뷰, 클릭(elementInteractions), 폼 입력(formInteractions)을 자동으로 보낸다.
 * 키(NEXT_PUBLIC_AMPLITUDE_API_KEY)가 없으면 아무것도 하지 않는다.
 */
export default function AmplitudeInit() {
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
    if (!apiKey || isTestMode()) return; // 테스트 기기는 초기화 자체를 하지 않는다
    amplitude.init(apiKey, {
      autocapture: {
        pageViews: true,
        sessions: true,
        formInteractions: true,
        // 클릭은 기본으로 꺼져 있어서 직접 켠다
        elementInteractions: true,
      },
    });
    // 실험 그룹을 사용자 속성으로도 남긴다. 실험 밖(none) 방문이 기존 값을 덮어쓰지 않게 건너뛴다
    const variant = getVariant();
    if (variant !== "none") amplitude.identify(new amplitude.Identify().set("ab_variant", variant));
    // 자동 수집을 포함한 모든 이벤트에 앱 버전을 붙인다
    amplitude.add({
      name: "app-version",
      type: "enrichment",
      setup: async () => undefined,
      execute: async (event) => {
        event.event_properties = { ...event.event_properties, app_version: "v3.2", ab_variant: getVariant(), ...(IS_TOSS && { platform: "toss" }) };
        return event;
      },
    });
  }, []);

  return null;
}
