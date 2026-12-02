"use client";

import Script from "next/script";
import { KAKAO_SDK_URL } from "@/lib/kakao";

/** 카카오 SDK를 불러와 초기화한다. 키(NEXT_PUBLIC_KAKAO_JS_KEY)가 없으면 아무것도 하지 않는다 */
export default function KakaoInit() {
  const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
  if (!key) return null;
  return (
    <Script
      src={KAKAO_SDK_URL}
      strategy="afterInteractive"
      onReady={() => {
        if (window.Kakao && !window.Kakao.isInitialized()) window.Kakao.init(key);
      }}
    />
  );
}
