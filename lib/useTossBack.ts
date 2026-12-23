"use client";

import { useEffect, useRef } from "react";
import { IS_TOSS } from "./toss";

/**
 * 토스 뒤로가기(‹)를 가로채 onBack으로 돌린다. active인 동안만 구독하고, 아니면 기본 동작(이전 화면·앱 종료)이다.
 * 구독 중에는 기본 동작이 막혀서 onBack이 직접 화면을 바꿔야 한다
 */
export function useTossBack(active: boolean, onBack: () => void) {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    if (!IS_TOSS || !active) return;
    let off: (() => void) | undefined;
    let dead = false;
    void import("@apps-in-toss/web-framework").then(({ graniteEvent }) => {
      if (dead) return;
      off = graniteEvent.addEventListener("backEvent", { onEvent: () => latest.current(), onError: () => {} });
    });
    return () => {
      dead = true;
      off?.();
    };
  }, [active]);
}
