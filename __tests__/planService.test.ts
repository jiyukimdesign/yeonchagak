import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { sanitizeConditions } from "../lib/ai";
import { parsePlanRequest } from "../lib/api";
import { buildPlanResponse } from "../lib/planService";
import { allowRequest } from "../lib/rateLimit";

type Reply = unknown | Error;

/** system 프롬프트로 조건 해석 호출과 이유 작성 호출을 구분하는 가짜 클라이언트 */
function fakeClient(replies: { interpret?: Reply; reasons?: Reply }): Anthropic {
  const create = async (params: { system: string }) => {
    const reply = params.system.includes("조건 해석기") ? replies.interpret : replies.reasons;
    if (reply instanceof Error) throw reply;
    return {
      stop_reason: "end_turn",
      content: [{ type: "text", text: typeof reply === "string" ? reply : JSON.stringify(reply) }],
    };
  };
  return { messages: { create } } as unknown as Anthropic;
}

const request = (condition: string, excludeMonths: number[] = [], keepLeave = 0, preferMonths: number[] = []) => ({
  leave: 7,
  chips: ["최대한 길게"],
  condition,
  excludeMonths,
  keepLeave,
  preferMonths,
});

describe("buildPlanResponse", () => {
  it("조건 해석이 되면 keepLeave를 빼고 계산하고, 이유와 요약을 쓴다", async () => {
    const client = fakeClient({
      interpret: { excludeMonths: [6], keepLeave: 1, preferMonths: [], note: "6월 빼고, 1개 남겨서 짰어요" },
      reasons: { plans: [] },
    });
    const res = await buildPlanResponse(request("6월은 빼고 1개는 비상용으로"), client);

    expect(res.conditionIgnored).toBe(false);
    expect(res.note).toBe("6월 빼고, 1개 남겨서 짰어요");
    expect(res.excludeMonths).toEqual([6]);
    for (const p of res.plans) expect(p.leaveDates.length).toBeLessThanOrEqual(6);
  });

  it("이유 작성 결과를 id에 맞춰 넣고, 없거나 40자를 넘으면 기본 문구를 쓴다", async () => {
    const base = await buildPlanResponse(request(""), null);
    const [a, b] = base.plans;
    const client = fakeClient({
      reasons: { plans: [{ id: a.id, why: "연휴 사이를 이었어요" }, { id: b.id, why: "가".repeat(41) }] },
    });
    const res = await buildPlanResponse(request(""), client);

    expect(res.plans[0].why).toBe("연휴 사이를 이었어요");
    expect(res.plans[1].why).toBe(base.plans[1].why);
    expect(res.plans[1].why).toMatch(/^연차 \d+개로 \d+일 쉬어요$/);
  });

  it("조건 해석이 실패하면 조건 없이 칩만으로 계산하고 표시한다", async () => {
    const client = fakeClient({ interpret: new Error("timeout") });
    const res = await buildPlanResponse(request("6월은 빼줘"), client);
    const plain = await buildPlanResponse(request(""), null);

    expect(res.conditionIgnored).toBe(true);
    expect(res.note).toBeNull();
    expect(res.plans.map((p) => p.id)).toEqual(plain.plans.map((p) => p.id));
  });

  it("JSON이 아닌 응답도 실패로 처리한다", async () => {
    const res = await buildPlanResponse(request("6월 빼줘"), fakeClient({ interpret: "죄송하지만" }));
    expect(res.conditionIgnored).toBe(true);
  });

  it("API 키가 없으면(client null) 조건이 있을 때만 표시한다", async () => {
    expect((await buildPlanResponse(request("6월 빼줘"), null)).conditionIgnored).toBe(true);
    expect((await buildPlanResponse(request(""), null)).conditionIgnored).toBe(false);
  });

  it("직접 고른 달은 AI 없이도 적용한다", async () => {
    const res = await buildPlanResponse(request("", [5]), null);
    expect(res.excludeMonths).toEqual([5]);
    expect(res.note).toBe("5월 빼고 짰어요");
    for (const p of res.plans) expect(p.leaveDates.some((d) => d.startsWith("2027-05"))).toBe(false);
  });

  it("직접 고른 달과 AI가 읽은 달을 합친다", async () => {
    const client = fakeClient({
      interpret: { excludeMonths: [6], keepLeave: 0, preferMonths: [], note: "6월 빼고 짰어요" },
      reasons: { plans: [] },
    });
    const res = await buildPlanResponse(request("6월은 빼줘", [5]), client);
    expect(res.excludeMonths).toEqual([5, 6]);
    expect(res.note).toBe("5, 6월 빼고 짰어요");
  });

  it("조건 해석이 실패해도 직접 고른 달은 남긴다", async () => {
    const client = fakeClient({ interpret: new Error("timeout") });
    const res = await buildPlanResponse(request("아무 말", [5]), client);
    expect(res.conditionIgnored).toBe(true);
    expect(res.excludeMonths).toEqual([5]);
  });

  it("칩 조건(남길 연차, 선호 달)은 AI 없이 적용한다", async () => {
    const res = await buildPlanResponse(request("", [], 1, [9, 10, 11]), null);
    expect(res.note).toBe("1개 남겨서, 9, 10, 11월 위주로 짰어요");
    for (const p of res.plans) expect(p.leaveDates.length).toBeLessThanOrEqual(6);
  });

  it("이유 작성이 실패해도 기본 문구로 결과를 준다", async () => {
    const client = fakeClient({ reasons: new Error("down") });
    const res = await buildPlanResponse(request(""), client);
    expect(res.plans.length).toBeGreaterThan(0);
    expect(res.plans[0].why).toBe("연차 7개로 16일 쉬어요");
  });
});

describe("sanitizeConditions", () => {
  it("범위를 보정한다", () => {
    const c = sanitizeConditions(
      { excludeMonths: [0, 6, 6, 13], keepLeave: 99, preferMonths: [6, 9], note: "가".repeat(31) },
      7,
    );
    expect(c).toEqual({ excludeMonths: [6], keepLeave: 7, preferMonths: [9], note: "" });
  });

  it("스키마에 맞지 않으면 null이다", () => {
    expect(sanitizeConditions(null, 7)).toBeNull();
    expect(sanitizeConditions({ excludeMonths: "6월", keepLeave: 1, preferMonths: [], note: "" }, 7)).toBeNull();
    expect(sanitizeConditions({ excludeMonths: [], keepLeave: 1.5, preferMonths: [], note: "" }, 7)).toBeNull();
  });
});

describe("parsePlanRequest", () => {
  it("범위 밖이거나 형식이 틀리면 null이다", () => {
    expect(parsePlanRequest({ leave: 26, chips: [] })).toBeNull();
    expect(parsePlanRequest({ leave: 1.5, chips: [] })).toBeNull();
    expect(parsePlanRequest({ leave: 8, chips: "x" })).toBeNull();
    expect(parsePlanRequest(null)).toBeNull();
  });

  it("제외 달은 1~12 정수만 남기고 중복을 없앤다", () => {
    const req = parsePlanRequest({ leave: 8, chips: [], excludeMonths: [6, 6, 0, 13, 1.5, "7", 3] });
    expect(req?.excludeMonths).toEqual([3, 6]);
    expect(parsePlanRequest({ leave: 8, chips: [] })?.excludeMonths).toEqual([]);
    expect(parsePlanRequest({ leave: 8, chips: [], excludeMonths: "6" })).toBeNull();
  });

  it("남길 연차는 0~연차 수로 보정하고 선호 달은 1~12만 남긴다", () => {
    const req = parsePlanRequest({ leave: 3, chips: [], keepLeave: 9, preferMonths: [9, 13, 9] });
    expect(req?.keepLeave).toBe(3);
    expect(req?.preferMonths).toEqual([9]);
    expect(parsePlanRequest({ leave: 3, chips: [], keepLeave: -2 })?.keepLeave).toBe(0);
    expect(parsePlanRequest({ leave: 3, chips: [], keepLeave: 1.5 })).toBeNull();
  });

  it("알 수 없는 칩은 버리고 조건은 200자로 자른다", () => {
    const req = parsePlanRequest({ leave: 8, chips: ["골고루 쉬기", "항공권 싼 때", "골고루 쉬기"], condition: "가".repeat(300) });
    expect(req?.chips).toEqual(["골고루 쉬기"]);
    expect(req?.condition).toHaveLength(200);
  });
});

describe("allowRequest", () => {
  it("같은 IP가 1분에 10번을 넘기면 막는다", () => {
    const now = 1_000_000;
    const results = Array.from({ length: 11 }, () => allowRequest("1.2.3.4", now));
    expect(results.slice(0, 10).every(Boolean)).toBe(true);
    expect(results[10]).toBe(false);
    expect(allowRequest("1.2.3.4", now + 61_000)).toBe(true);
    expect(allowRequest("5.6.7.8", now)).toBe(true);
  });
});
