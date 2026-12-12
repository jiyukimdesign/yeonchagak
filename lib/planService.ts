import type Anthropic from "@anthropic-ai/sdk";
import { interpretCondition, writeReasons } from "./ai";
import type { PlanRequest, PlanResponse } from "./api";
import { NO_CONDITIONS, recommend, type Conditions } from "./planner";
import { describeConditions } from "./text";

/**
 * 조합 계산은 코드가 하고, AI는 조건 해석과 이유 작성만 맡는다.
 * client가 null이거나 호출이 실패하면 칩만으로 계산한 결과와 기본 문구를 돌려준다.
 */
export async function buildPlanResponse(
  request: PlanRequest,
  client: Anthropic | null,
): Promise<PlanResponse> {
  // 직접 고른 달과 칩 조건은 AI와 상관없이 항상 적용한다
  const manual = request.excludeMonths;
  const hasManual = manual.length > 0 || request.keepLeave > 0 || request.preferMonths.length > 0;
  let conditions: Conditions = {
    ...NO_CONDITIONS,
    excludeMonths: manual,
    keepLeave: request.keepLeave,
    preferMonths: request.preferMonths,
    avoidRanges: request.avoidRanges ?? [],
  };
  let note: string | null = null;
  let conditionIgnored = false;
  let aiAvailable = client !== null;

  if (request.condition !== "") {
    const interpreted = client ? await interpretCondition(client, request) : null;
    if (interpreted) {
      const excludeMonths = [...new Set([...manual, ...interpreted.excludeMonths])].sort((a, b) => a - b);
      conditions = {
        ...interpreted,
        avoidRanges: request.avoidRanges ?? [],
        excludeMonths,
        keepLeave: Math.max(interpreted.keepLeave, request.keepLeave),
        preferMonths: [...new Set([...interpreted.preferMonths, ...request.preferMonths])].sort((a, b) => a - b),
      };
      // 직접 고른 달이 있으면 AI 요약에 빠질 수 있어서 코드가 만든 요약을 쓴다
      note = (!hasManual && interpreted.note) || describeConditions(conditions) || null;
    } else {
      conditionIgnored = true;
      aiAvailable = false;
    }
  }
  if (note === null && hasManual) note = describeConditions(conditions) || null;

  const plans = recommend({ leave: request.leave, half: request.half, chips: request.chips, conditions });

  if (client && aiAvailable && plans.length > 0) {
    const reasons = await writeReasons(client, plans, note);
    if (reasons) {
      for (const plan of plans) plan.why = reasons.get(plan.id) ?? plan.why;
    }
  }

  return { plans, note, excludeMonths: conditions.excludeMonths, avoidRanges: conditions.avoidRanges ?? [], conditionIgnored };
}
