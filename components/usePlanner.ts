"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import type { PlanRequest, PlanResponse } from "@/lib/api";
import { planLocally } from "@/lib/localPlan";
import { IS_TOSS } from "@/lib/toss";

const CLIENT_TIMEOUT_MS = 45_000;

export interface PlanResult extends PlanResponse {
  /** 이 결과를 계산할 때 쓴 연차 수 */
  leave: number;
  /** 서버 호출이 실패해 이 기기에서 칩만으로 계산했는지. 토스 빌드는 서버를 안 불러서 항상 false다 */
  usedFallback: boolean;
  /** 서버 없이 이 기기에서 계산했는지(토스 빌드) */
  local: boolean;
}

/** "연차각 재보기": 서버에서 계산하고, 서버가 실패하면 칩만으로 이 기기에서 계산한다. 토스 빌드는 처음부터 이 기기에서 계산한다 */
export function usePlanner(onToast: (message: string) => void) {
  const [result, setResult] = useState<PlanResult | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async (request: PlanRequest): Promise<PlanResult> => {
    trackEvent("recalc_click");
    setLoading(true);

    let data: PlanResponse;
    let usedFallback = false;
    if (IS_TOSS) {
      // 토스 빌드는 서버를 부르지 않고 이 기기에서 바로 계산한다(CORS·서버 장애·AI 비용에 기대지 않는다)
      data = planLocally(request);
    } else {
      try {
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
          signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`status ${response.status}`);
        data = (await response.json()) as PlanResponse;
      } catch {
        usedFallback = true;
        data = planLocally(request);
      }
    }

    if (data.conditionIgnored) onToast("추가 조건은 빼고 짰어요");
    const next = { ...data, leave: request.leave, usedFallback, local: IS_TOSS };
    setResult(next);
    setLoading(false);
    return next;
  };

  return { result, loading, run };
}
