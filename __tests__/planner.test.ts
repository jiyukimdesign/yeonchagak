import { describe, expect, it } from "vitest";
import { firstHoliday, holidayMonthKey, weekday } from "../lib/calendar";
import { commonPlans } from "../lib/common";
import holidays from "../lib/holidays.json";
import { NO_CONDITIONS, buildCandidates, recommend } from "../lib/planner";

const longest = ["최대한 길게"];
const total = (p: { start: string; end: string }) =>
  (Date.parse(p.end) - Date.parse(p.start)) / 86_400_000 + 1;

describe("M2 완료 조건: 기준 케이스", () => {
  it("연차 7개 → 2027년은 16일 (5/1~5/16), 가장 긴 건 2028년 추석 18일", () => {
    const plans = recommend({ leave: 7, chips: longest, conditions: NO_CONDITIONS });
    const chuseok28 = plans.find((p) => p.start === "2028-09-22");
    expect(chuseok28?.end).toBe("2028-10-09");
    expect(chuseok28 && total(chuseok28)).toBe(18);
    expect(Math.max(...plans.map(total))).toBe(18);
    const may = plans.find((p) => p.start === "2027-05-01");
    expect(may && total(may)).toBe(16);
    expect(may?.end).toBe("2027-05-16");
    expect(may?.leaveDates).toHaveLength(7);
  });

  it("연차 2개 → 2027년은 9일 (9/11~9/19, 추석), 가장 긴 건 2028년 추석 11일", () => {
    const plans = recommend({ leave: 2, chips: longest, conditions: NO_CONDITIONS });
    const chuseok28 = plans.find((p) => p.start === "2028-09-29");
    expect(chuseok28?.end).toBe("2028-10-09");
    expect(chuseok28 && total(chuseok28)).toBe(11);
    const chuseok = plans.find((p) => p.start === "2027-09-11");
    expect(chuseok && total(chuseok)).toBe(9);
    expect(chuseok?.end).toBe("2027-09-19");
    expect(chuseok?.leaveDates).toEqual(["2027-09-13", "2027-09-17"]);
  });

  it("오늘 이후 날짜에만 연차를 쓴다: 2027년 중반이면 그 앞 날짜는 쓰지 않는다", () => {
    const cands = buildCandidates(8, [], "2027-06-01");
    for (const c of cands) for (const d of c.leaveDates) expect(d >= "2027-06-01").toBe(true);
    expect(cands.some((c) => c.leaveDates.some((d) => d.startsWith("2028-")))).toBe(true);
  });

  it("2028년 12월 31일까지만 연차를 쓴다", () => {
    for (const c of buildCandidates(8)) for (const d of c.leaveDates) expect(d <= "2028-12-31").toBe(true);
  });

  it("연차 4개 → 9일 (12/25~1/2, 연말연시 패딩 케이스)", () => {
    const found = buildCandidates(4).find(
      (c) => c.start === "2027-12-25" && c.end === "2028-01-02",
    );
    expect(found).toBeDefined();
    expect(found?.totalDays).toBe(9);
    expect(found?.leaveDates).toEqual(["2027-12-28", "2027-12-29", "2027-12-30", "2027-12-31"]);
  });
});

describe("공휴일 데이터", () => {
  it("2027년 공휴일은 24일이다", () => {
    expect(holidays.filter((h) => h.date.startsWith("2027-"))).toHaveLength(24);
  });

  it("2028년 공휴일은 18일이다 (국회의원 선거일 포함, 추석은 개천절과 겹쳐 대체 하루)", () => {
    expect(holidays.filter((h) => h.date.startsWith("2028-"))).toHaveLength(18);
    expect(holidays.find((h) => h.date === "2028-10-05")?.name).toBe("대체");
    expect(holidays.find((h) => h.date === "2028-04-12")?.name).toBe("국회의원 선거일");
  });

  it("2028년 설날 연휴는 1/26~28이다", () => {
    const seollal = holidays.filter((h) => h.date.startsWith("2028-") && h.name === "설날").map((h) => h.date);
    expect(seollal).toEqual(["2028-01-26", "2028-01-27", "2028-01-28"]);
  });
});

describe("조건 반영", () => {
  it("keepLeave를 뺀 연차만 쓴다 (7개 중 1개 남기면 6개 이하)", () => {
    const plans = recommend({
      leave: 7,
      chips: longest,
      conditions: { ...NO_CONDITIONS, keepLeave: 1 },
    });
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) expect(p.leaveDates.length).toBeLessThanOrEqual(6);
  });

  it("excludeMonths: 그 달에 연차를 쓰는 조합은 없다", () => {
    const plans = recommend({
      leave: 8,
      chips: longest,
      conditions: { ...NO_CONDITIONS, excludeMonths: [5, 9] },
    });
    for (const p of plans) {
      for (const d of p.leaveDates) expect([5, 9]).not.toContain(Number(d.slice(5, 7)));
    }
  });

  it("연차 아끼기: 연차 1개당 일수가 가장 높은 조합이 들어 있다", () => {
    const plans = recommend({ leave: 8, chips: ["연차 아끼기"], conditions: NO_CONDITIONS });
    const best = Math.max(...buildCandidates(8).filter((c) => c.leaveCount >= 1).map((c) => c.totalDays / c.leaveCount));
    expect(plans.every((p) => p.leaveDates.length >= 1)).toBe(true);
    expect(Math.max(...plans.map((p) => total(p) / p.leaveDates.length))).toBe(best);
  });

  it("결과는 날짜가 가까운 순으로 나온다", () => {
    for (const chips of [longest, ["연차 아끼기"], ["골고루 쉬기"]]) {
      const starts = recommend({ leave: 8, chips, conditions: NO_CONDITIONS }).map((p) => p.start);
      expect(starts).toEqual([...starts].sort());
    }
  });

  it("선호하는 달이 아닌 조합은 날짜가 빨라도 맨 뒤에 둔다", () => {
    const plans = recommend({ leave: 8, chips: longest, conditions: { ...NO_CONDITIONS, preferMonths: [10] } });
    const flags = plans.map((p) => !!p.notPreferred);
    expect(flags).toEqual([...flags].sort((a, b) => Number(a) - Number(b)));
  });

  it("골고루 쉬기: 연차를 쓰는 6일 이하의 짧은 연휴만 나온다", () => {
    const plans = recommend({ leave: 8, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) {
      expect(total(p)).toBeLessThanOrEqual(6);
      expect(p.leaveDates.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("골고루 쉬기: 조합들의 연차 합이 남은 연차를 넘지 않고 날짜가 겹치지 않는다", () => {
    for (const leave of [3, 5, 8]) {
      const plans = recommend({ leave, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
      const sum = plans.reduce((acc, p) => acc + p.leaveDates.length, 0);
      expect(sum).toBeLessThanOrEqual(leave);
      for (let i = 0; i < plans.length; i++) {
        for (let j = i + 1; j < plans.length; j++) {
          expect(plans[i].start <= plans[j].end && plans[j].start <= plans[i].end).toBe(false);
        }
      }
    }
  });

  it("골고루 쉬기: 남은 연차까지 나눠 쓰고 달 순서로 놓는다", () => {
    const plans = recommend({ leave: 8, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    expect(plans.reduce((acc, p) => acc + p.leaveDates.length, 0)).toBe(8);
    const starts = plans.map((p) => p.start);
    expect([...starts].sort()).toEqual(starts);
  });

  it("골고루 쉬기: 한 달에 연휴 하나씩만 나온다", () => {
    const plans = recommend({ leave: 12, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    const months = plans.map((p) => holidayMonthKey(p));
    expect(new Set(months).size).toBe(months.length);
    // 공휴일이 있는 달만 나온다. 2027년은 4월·11월에 공휴일이 없어 10개
    expect(plans).toHaveLength(10);
  });

  it("골고루 쉬기: 공휴일이 하나도 없는 연휴는 빼고, 추석 6일을 넣는다", () => {
    const plans = recommend({ leave: 8, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    for (const p of plans) expect(firstHoliday(p)).toBeDefined();
    expect(plans.map((p) => [p.start, p.end])).toContainEqual(["2027-09-11", "2027-09-16"]);
  });

  it("골고루 쉬기: 삼일절은 연차가 3월에 있는 2/27~3/2로 고른다", () => {
    const plans = recommend({ leave: 8, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    expect(plans.map((p) => [p.start, p.end])).toContainEqual(["2027-02-27", "2027-03-02"]);
  });

  it("골고루 쉬기: 연차가 후보 달보다 많으면 늘어나는 날이 큰 연휴부터 늘린다", () => {
    const plans = recommend({ leave: 15, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    expect(plans.map((p) => [p.start, p.end])).toContainEqual(["2027-09-11", "2027-09-19"]);
    expect(plans.reduce((n, p) => n + p.leaveDates.length, 0)).toBe(15);
    expect(plans).toHaveLength(10);
  });

  it("골고루 쉬기: 더 늘릴 수 없으면 남은 연차는 쓰지 않는다", () => {
    const plans = recommend({ leave: 30, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    expect(plans.reduce((n, p) => n + p.leaveDates.length, 0)).toBeLessThanOrEqual(30);
    for (const p of plans) expect(p.start.startsWith("2027") && p.end.startsWith("2027")).toBe(true);
  });

  it("골고루 쉬기: 삼일절 연휴는 시작이 2월이어도 3월로 센다", () => {
    const plans = recommend({ leave: 8, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS });
    const march = plans.find((p) => holidayMonthKey(p) === "2027-03");
    expect(march).toBeDefined();
    expect(march && total(march)).toBe(4);
  });

  it("골고루 쉬기: 비상용으로 남긴 연차는 합계에 쓰지 않는다", () => {
    const plans = recommend({ leave: 4, chips: ["골고루 쉬기"], conditions: { ...NO_CONDITIONS, keepLeave: 2 } });
    expect(plans.reduce((acc, p) => acc + p.leaveDates.length, 0)).toBeLessThanOrEqual(2);
  });

  it("주말 붙이기: 토요일에 시작해 일요일에 끝난다", () => {
    const plans = recommend({ leave: 8, chips: ["주말 붙이기"], conditions: NO_CONDITIONS });
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) {
      expect(weekday(p.start)).toBe(6);
      expect(weekday(p.end)).toBe(0);
    }
  });

  it("조합은 서로 날짜가 겹치지 않고 최대 3개다", () => {
    const plans = recommend({ leave: 8, chips: longest, conditions: NO_CONDITIONS });
    expect(plans.length).toBeLessThanOrEqual(3);
    for (let i = 0; i < plans.length; i++) {
      for (let j = i + 1; j < plans.length; j++) {
        expect(plans[i].start <= plans[j].end && plans[j].start <= plans[i].end).toBe(false);
      }
    }
  });

  it("preferMonths: 선호 달 조합이 앞에 오고, 훨씬 긴 다른 달 조합은 마지막에 표시와 함께 낀다", () => {
    const plans = recommend({
      leave: 8,
      chips: longest,
      conditions: { ...NO_CONDITIONS, preferMonths: [9, 10, 11] },
    });
    expect(plans).toHaveLength(3);
    const flagged = plans.filter((p) => p.notPreferred);
    expect(flagged.length).toBeLessThanOrEqual(1);
    if (flagged.length === 1) expect(plans[2].notPreferred).toBe(true);
    expect(plans[0].notPreferred).toBeUndefined();
  });

  it("연차 0개: 공휴일과 주말만으로 만든 연휴를 준다", () => {
    const plans = recommend({ leave: 0, chips: longest, conditions: NO_CONDITIONS });
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) expect(p.leaveDates).toHaveLength(0);
  });

  it("골고루 쉬기인데 연차 0개면 빈 결과다", () => {
    expect(recommend({ leave: 0, chips: ["골고루 쉬기"], conditions: NO_CONDITIONS })).toEqual([]);
  });
});

describe("친구 공통 조합", () => {
  it("작은 연차 수 이하만 나오고 이유는 코드 문구다", () => {
    const plans = commonPlans(8, [], 3, []);
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) {
      expect(p.leaveDates.length).toBeLessThanOrEqual(3);
      expect(p.why).toMatch(/^둘 다 연차 \d+개로 \d+일 쉬어요$/);
    }
  });

  it("두 사람의 제외 달을 모두 피한다", () => {
    const plans = commonPlans(8, [5], 8, [9]);
    for (const p of plans) {
      for (const d of p.leaveDates) expect([5, 9]).not.toContain(Number(d.slice(5, 7)));
    }
  });
});
