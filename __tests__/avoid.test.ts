import { describe, expect, it } from "vitest";
import { parsePlanRequest } from "../lib/api";
import { decodeRanges, encodeRanges, isAvoided, normalizeRanges, rangeDays, rangeLabel, rangeSummary, rangeYear } from "../lib/avoid";
import { commonPlans } from "../lib/common";
import { buildInviteUrl, parseInvite } from "../lib/invite";
import { DEFAULT_CONDITIONS, avoidSummary, changeSummary, changedFields, prevSummary, toRequest } from "../lib/planConditions";
import { NO_CONDITIONS, attachHalves, buildCandidates, recommend } from "../lib/planner";

const r = (start: string, end: string) => ({ start, end });
const overlaps = (c: { start: string; end: string }, a: { start: string; end: string }) => c.start <= a.end && a.start <= c.end;

describe("피할 기간", () => {
  it("올바른 기간만 남기고 시작일 순으로 3개까지 둔다", () => {
    const { ranges, invalid } = normalizeRanges([
      r("2027-05-01", "2027-05-02"),
      r("2027-03-22", "2027-04-09"),
      r("2026-12-31", "2027-01-02"),
      r("2027-06-02", "2027-06-01"),
      r("2027-07-01", "2027-07-01"),
      r("2027-08-01", "2027-08-02"),
    ]);
    expect(ranges.map((x) => x.start)).toEqual(["2027-03-22", "2027-05-01", "2027-07-01"]);
    expect(invalid).toBe(true);
    expect(normalizeRanges([r("2027-07-01", "2027-07-01")]).invalid).toBe(false);
  });

  it("글자와 날짜 수", () => {
    const a = r("2027-03-22", "2027-04-09");
    expect(rangeLabel(a)).toBe("3월 22일(월) ~ 4월 9일(금)");
    expect(rangeDays(a)).toBe(19);
    expect(rangeYear(a)).toBe("2027년");
    expect(rangeYear(r("2027-12-20", "2028-01-05"))).toBe("2027~2028년");
    expect(isAvoided("2027-04-09", [a])).toBe(true);
    expect(isAvoided("2027-04-10", [a])).toBe(false);
  });

  it("초대 링크용 글자로 바꿨다가 되돌린다", () => {
    const list = [r("2027-03-22", "2027-04-09"), r("2027-12-20", "2028-01-05")];
    expect(encodeRanges(list)).toBe("20270322-20270409,20271220-20280105");
    expect(decodeRanges(encodeRanges(list))).toEqual({ ranges: list, invalid: false });
    expect(decodeRanges("abc").invalid).toBe(true);
    expect(decodeRanges(undefined)).toEqual({ ranges: [], invalid: false });
  });

  it("초대 주소에 피할 기간이 들어가고 다시 읽힌다", () => {
    const url = new URL(buildInviteUrl("http://x", 8, [6], "/invite", [r("2027-03-22", "2027-04-09")]));
    expect(url.searchParams.get("av")).toBe("20270322-20270409");
    expect(parseInvite("8", "6", url.searchParams.get("av") ?? undefined).avoidRanges).toEqual([r("2027-03-22", "2027-04-09")]);
    expect(buildInviteUrl("http://x", 8, [])).toBe("http://x/invite?leave=8");
  });

  it("요청 본문에서 틀린 기간은 버린다", () => {
    const req = parsePlanRequest({ leave: 8, chips: [], avoidRanges: [r("2027-03-22", "2027-04-09"), r("x", "y")] });
    expect(req?.avoidRanges).toEqual([r("2027-03-22", "2027-04-09")]);
    expect(parsePlanRequest({ leave: 8, chips: [], avoidRanges: "no" })).toBeNull();
  });
});

describe("피할 기간 계산", () => {
  const longest = ["최대한 길게"];
  const input = (avoidRanges: ReturnType<typeof r>[]) => ({ leave: 10, chips: longest, conditions: { ...NO_CONDITIONS, avoidRanges } });

  it("피할 기간이 들어가는 조합은 모두 빠진다(주말·공휴일 포함)", () => {
    const a = r("2027-04-26", "2027-05-07");
    expect(recommend(input([])).some((p) => p.start === "2027-04-28" && p.end === "2027-05-16")).toBe(true);
    const plans = recommend(input([a]));
    expect(plans.some((p) => p.start === "2027-04-28" && p.end === "2027-05-16")).toBe(false);
    for (const p of plans) expect(overlaps(p, a)).toBe(false);
  });

  it("조합과 겹치지 않는 기간을 넣으면 결과가 그대로다", () => {
    expect(recommend(input([r("2027-03-22", "2027-04-09")]))).toEqual(recommend(input([])));
  });

  it("연말에 걸친 기간은 두 해 모두 반영한다", () => {
    const a = r("2027-12-20", "2028-01-05");
    const without = buildCandidates(10);
    expect(without.some((c) => c.start <= "2027-12-31" && c.end >= "2027-12-20")).toBe(true);
    expect(without.some((c) => c.start <= "2028-01-05" && c.end >= "2028-01-01")).toBe(true);
    for (const c of buildCandidates(10, [], undefined, [a])) expect(overlaps(c, a)).toBe(false);
  });

  it("하루짜리 기간도 막는다", () => {
    const day = r("2027-09-14", "2027-09-14");
    for (const c of buildCandidates(10, [], undefined, [day])) expect(overlaps(c, day)).toBe(false);
  });

  it("피할 기간 바로 앞뒤에서 끝나는 연휴는 남는다", () => {
    const cands = buildCandidates(3, [], undefined, [r("2027-09-14", "2027-09-14")]);
    expect(cands.some((c) => c.end === "2027-09-13")).toBe(true);
    expect(cands.some((c) => c.start === "2027-09-15")).toBe(true);
  });

  it("반차도 피할 기간에는 붙지 않는다", () => {
    const chuseok = { id: "c", start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"], why: "" };
    expect(attachHalves([chuseok], 2, [], undefined, [r("2027-09-10", "2027-09-10")])[0].halfDates).toEqual(["2027-09-20"]);
  });

  it("친구 초대 계산에도 초대한 사람의 피할 기간이 반영된다", () => {
    const a = r("2027-04-26", "2027-05-07");
    expect(commonPlans(8, [], 8, []).some((p) => overlaps(p, a))).toBe(true);
    for (const p of commonPlans(8, [], 8, [], [a])) expect(overlaps(p, a)).toBe(false);
  });
});

describe("조건 비교", () => {
  const base = { ...DEFAULT_CONDITIONS, leave: 10, style: ["최대한 길게"] };

  it("아무것도 안 바꾸면 바뀐 항목이 없다", () => {
    expect(changedFields(base, { ...base })).toEqual([]);
  });

  it("바꿨다가 원래대로 되돌리면 바뀐 항목이 없다", () => {
    const changed = { ...base, avoidMonths: [4], avoidRanges: [r("2027-03-22", "2027-04-09")] };
    expect(changedFields(base, changed)).toEqual(["avoid"]);
    expect(changedFields(base, { ...changed, avoidMonths: [], avoidRanges: [] })).toEqual([]);
  });

  it("칩을 고른 순서가 달라도 같은 값이다", () => {
    const a = { ...base, extras: ["x", "y"] };
    expect(changedFields(a, { ...a, extras: ["y", "x"] })).toEqual([]);
  });

  it("바뀐 점을 한 줄로 쓴다", () => {
    expect(changeSummary(base, { ...base, avoidRanges: [r("2027-04-26", "2027-05-07")] })).toBe("피할 때 추가 4월 26일(월) ~ 5월 7일(금)");
    expect(changeSummary(base, { ...base, half: 2, style: ["골고루 쉬기"] })).toBe("반차, 쉬는 방식 바뀜");
    expect(changeSummary(base, { ...base, leave: 12 })).toBe("남은 연차 10개 → 12개");
  });

  it("이전 결과 배너는 이전 조건의 값을 보여 준다", () => {
    const next = { ...base, style: ["연차 아끼기"] };
    expect(changeSummary(base, next)).toBe("쉬는 방식 연차 아끼기");
    expect(prevSummary(base, next)).toBe("쉬는 방식 최대한 길게");
    expect(prevSummary(base, { ...base, leave: 15 })).toBe("남은 연차 10개");
  });

  it("피할 때 줄의 값", () => {
    expect(avoidSummary(base)).toBe("없음");
    expect(avoidSummary({ avoidMonths: [4], avoidRanges: [r("2027-05-01", "2027-05-02")] })).toBe("4월 외 1개");
  });

  it("요청으로 바꾼다", () => {
    const req = toRequest({ ...base, extras: ["1개는 비상용으로 남겨줘"], avoidMonths: [4], avoidRanges: [r("2027-05-01", "2027-05-02")] });
    expect(req).toMatchObject({ leave: 10, chips: ["최대한 길게"], excludeMonths: [4], keepLeave: 1 });
    expect(req.avoidRanges).toHaveLength(1);
  });
});

describe("피드백", () => {
  it("의견은 앞뒤 공백을 지우고 300자까지만 보낸다", async () => {
    const { clampComment, MAX_COMMENT } = await import("../lib/feedback");
    expect(clampComment("  좋아요  ")).toBe("좋아요");
    expect(clampComment("가".repeat(500))).toHaveLength(MAX_COMMENT);
  });

  it("날짜 시트 요약 줄 날짜", () => {
    expect(rangeSummary({ start: "2027-05-05", end: "2027-05-12" })).toBe("5월 5일(수) ~ 12일(수)");
    expect(rangeSummary({ start: "2027-05-28", end: "2027-06-03" })).toBe("5월 28일(금) ~ 6월 3일(목)");
    expect(rangeSummary({ start: "2027-12-30", end: "2028-01-02" })).toBe("2027년 12월 30일(목) ~ 2028년 1월 2일(일)");
    expect(rangeSummary({ start: "2027-05-05", end: "2027-05-05" })).toBe("5월 5일(수)");
    expect(rangeDays({ start: "2027-05-05", end: "2027-05-12" })).toBe(8);
  });
});
