import { describe, expect, it } from "vitest";
import type { PlanRequest } from "../lib/api";
import { planLocally } from "../lib/localPlan";
import { buildPlanResponse } from "../lib/planService";

const base: PlanRequest = { leave: 15, half: 0, chips: [], condition: "", excludeMonths: [], keepLeave: 0, preferMonths: [] };

// 서버(buildPlanResponse, AI 없이)와 기기 계산(planLocally)이 같은 입력에서 같은 결과를 내는지.
// 토스 빌드는 서버를 안 부르고 planLocally만 쓴다
const CASES: [string, PlanRequest][] = [
  ["15개 최대한 길게", { ...base, leave: 15, chips: ["최대한 길게"] }],
  ["8개 연차 아끼기", { ...base, leave: 8, chips: ["연차 아끼기"] }],
  ["10개 골고루 쉬기", { ...base, leave: 10, chips: ["골고루 쉬기"] }],
  ["12개 주말 붙이기 + 5월 빼기 + 기간 피하기", { ...base, leave: 12, chips: ["주말 붙이기"], excludeMonths: [5], avoidRanges: [{ start: "2027-09-10", end: "2027-09-20" }] }],
];

describe("서버 결과와 기기 계산 결과가 같다", () => {
  for (const [name, request] of CASES) {
    it(name, async () => {
      const server = await buildPlanResponse(request, null);
      const local = planLocally(request);
      expect(local.plans.length).toBeGreaterThan(0);
      // 날짜와 순위
      expect(local.plans.map((p) => [p.rank, p.start, p.end])).toEqual(server.plans.map((p) => [p.rank, p.start, p.end]));
      // 연차 날짜와 문구까지 전부
      expect(local).toEqual(server);
    });
  }
});
