import type Anthropic from "@anthropic-ai/sdk";
import { interpretCondition, writeReasons } from "./ai";
import type { PlanRequest, PlanResponse } from "./api";
import { NO_CONDITIONS, recommend } from "./planner";
import { describeConditions } from "./text";

/**
 * 조합 계산은 코드가 하고, AI는 조건 해석과 이유 작성만 맡는다.
 * client가 null이거나 호출이 실패하면 칩만으로 계산한 결과와 기본 문구를 돌려준다.
 */
export async function buildPlanResponse(
  request: PlanRequest,
  client: Anthropic | null,
): Promise<PlanResponse> {
  let conditions = NO_CONDITIONS;
  let note: string | null = null;
  let conditionIgnored = false;
  let aiAvailable = client !== null;

  if (request.condition !== "") {
    const interpreted = client ? await interpretCondition(client, request) : null;
    if (interpreted) {
      conditions = interpreted;
      note = interpreted.note || describeConditions(interpreted) || null;
    } else {
      conditionIgnored = true;
      aiAvailable = false;
    }
  }

  const plans = recommend({ leave: request.leave, chips: request.chips, conditions });

  if (client && aiAvailable && plans.length > 0) {
    const reasons = await writeReasons(client, plans, note);
    if (reasons) {
      for (const plan of plans) plan.why = reasons.get(plan.id) ?? plan.why;
    }
  }

  return { plans, note, excludeMonths: conditions.excludeMonths, conditionIgnored };
}
