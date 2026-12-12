"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import type { PlanRequest, PlanResponse } from "@/lib/api";
import { NO_CONDITIONS, recommend } from "@/lib/planner";
import { describeConditions } from "@/lib/text";

const CLIENT_TIMEOUT_MS = 45_000;

export interface PlanResult extends PlanResponse {
  /** 이 결과를 계산할 때 쓴 연차 수 */
  leave: number;
  /** 서버 호출이 실패해 이 기기에서 칩만으로 계산했는지 */
  usedFallback: boolean;
}

/** "연차각 재보기": 서버에서 계산하고, 서버가 실패하면 칩만으로 이 기기에서 계산한다 */
export function usePlanner(onToast: (message: string) => void) {
  const [result, setResult] = useState<PlanResult | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async (request: PlanRequest): Promise<PlanResult> => {
    trackEvent("recalc_click");
    setLoading(true);

    const fallback = {
      ...NO_CONDITIONS,
      excludeMonths: request.excludeMonths,
      keepLeave: request.keepLeave,
      preferMonths: request.preferMonths,
      avoidRanges: request.avoidRanges ?? [],
    };
    let data: PlanResponse;
    let usedFallback = false;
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
      data = {
        plans: recommend({
          leave: request.leave,
          half: request.half,
          chips: request.chips,
          conditions: fallback,
        }),
        note: describeConditions(fallback) || null,
        excludeMonths: request.excludeMonths,
        avoidRanges: request.avoidRanges ?? [],
        conditionIgnored: request.condition.trim() !== "",
      };
    }

    if (data.conditionIgnored) onToast("추가 조건은 빼고 짰어요");
    const next = { ...data, leave: request.leave, usedFallback };
    setResult(next);
    setLoading(false);
    return next;
  };

  return { result, loading, run };
}
