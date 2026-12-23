import type { PlanRequest, PlanResponse } from "./api";
import { NO_CONDITIONS, recommend } from "./planner";
import { describeConditions } from "./text";

/**
 * 서버(/api/plan) 없이 이 기기에서 칩과 직접 고른 조건만으로 계산한다. AI 문장은 없어서 why는 기본 문구다.
 * 서버가 실패했을 때의 폴백이자 토스 빌드의 기본 경로다. 서버는 condition이 비면 같은 계산을 한다
 */
export function planLocally(request: PlanRequest): PlanResponse {
  const conditions = {
    ...NO_CONDITIONS,
    excludeMonths: request.excludeMonths,
    keepLeave: request.keepLeave,
    preferMonths: request.preferMonths,
    avoidRanges: request.avoidRanges ?? [],
  };
  return {
    plans: recommend({ leave: request.leave, half: request.half, chips: request.chips, conditions }),
    note: describeConditions(conditions) || null,
    excludeMonths: request.excludeMonths,
    avoidRanges: request.avoidRanges ?? [],
    conditionIgnored: request.condition.trim() !== "",
  };
}
