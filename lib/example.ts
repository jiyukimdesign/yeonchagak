import { NO_CONDITIONS, recommend } from "./planner";
import type { Plan } from "./types";

/** B 첫 화면의 예시 조건. 안내 문구("기본 연차 15개, 최대한 길게")와 같이 바꾼다 */
export const EXAMPLE = { leave: 15, half: 0, chips: ["최대한 길게"] };

/** 예시 조건을 실제 추천 계산에 넣어 첫 카드를 만든다(결과 화면의 1번 카드와 같다). 숫자를 박아 두지 않는다 */
export function examplePlan(): Plan | undefined {
  return recommend({ ...EXAMPLE, conditions: NO_CONDITIONS })[0];
}
