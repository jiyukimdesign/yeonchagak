import { addDays, firstHoliday, holidayMonthKey, isOffDay, monthOf, weekday } from "./calendar";
import { type AvoidRange, isAvoided } from "./avoid";
import { MAX_LEAVE } from "./invite";
import { defaultWhy } from "./text";
import type { Plan } from "./types";

/** 연차를 쓸 수 있는 날짜의 처음과 끝. 오늘이 이보다 늦으면 오늘부터 쓴다 */
const FIRST_USABLE = "2027-01-01";
const LAST_USABLE = "2028-12-31";
/** 앞뒤 연휴가 이어질 수 있도록 공휴일 데이터에 맞춰 잡은 계산 구간 */
const WINDOW_START = "2026-12-20";
const WINDOW_END = "2029-01-10";

/** 한국 시간 기준 오늘 */
export function todayKST(): string {
  return new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
}

/** 연차를 쓸 수 있는 날짜 범위: 2027년 중 오늘 이후 + 2028년 전체 */
function usableRange(today: string): [string, string] {
  return [today > FIRST_USABLE ? today : FIRST_USABLE, LAST_USABLE];
}

export const MIN_DAYS = 3;
export const PLAN_COUNT = 3;
/** 골고루 쉬기: 연차를 써서 쉬는 짧은 연휴만 남긴다. 이 일수 이하가 "짧다"(추석 6일 포함). 공휴일이 하나도 없는 연휴는 뺀다 */
export const EVEN_MAX_DAYS = 6;
/** 골고루 쉬기: 한 달에 하나씩이라 최대 12개 */
export const EVEN_MAX_PLANS = 12;
/** 비선호 달 조합이 선호 달 조합보다 이만큼 길면 같이 보여준다 */
export const PREFER_MARGIN_DAYS = 3;

const SORT_CHIPS = ["최대한 길게", "연차 아끼기"] as const;

export interface Candidate {
  start: string;
  end: string;
  leaveDates: string[];
  totalDays: number;
  leaveCount: number;
}

export interface Conditions {
  excludeMonths: number[];
  /** 피하고 싶은 기간. 이 날짜가 하나라도 들어가는 연휴는 후보에서 뺀다 */
  avoidRanges?: AvoidRange[];
  keepLeave: number;
  preferMonths: number[];
  note: string;
}

export const NO_CONDITIONS: Conditions = {
  excludeMonths: [],
  keepLeave: 0,
  preferMonths: [],
  note: "",
};

export interface RecommendInput {
  leave: number;
  /** 반차 개수. 연휴 앞뒤 평일에 붙여 0.5일씩 더 쉰다. 없으면 0 */
  half?: number;
  chips: readonly string[];
  conditions: Conditions;
}

const DAYS: string[] = (() => {
  const days: string[] = [];
  for (let d = WINDOW_START; d <= WINDOW_END; d = addDays(d, 1)) days.push(d);
  return days;
})();
const OFF: boolean[] = DAYS.map(isOffDay);

const clampInt = (n: number, min: number, max: number) =>
  Math.min(Math.max(Math.trunc(n) || 0, min), max);

/** 스테퍼 값에서 남겨둘 연차를 뺀 사용 가능 연차 */
export function usableLeave(leave: number, keepLeave: number): number {
  return Math.max(0, clampInt(leave, 0, MAX_LEAVE) - clampInt(keepLeave, 0, MAX_LEAVE));
}

/**
 * 연차 budget개 이하로 만들 수 있는 연휴 구간을 모두 만든다.
 * - 구간 앞뒤의 쉬는 날은 항상 포함한다(앞뒤로 공짜로 늘릴 수 있으므로).
 * - 연차는 2027년(오늘 이후)과 2028년 평일에만 쓰고, 제외 달의 평일은 쓰지 않는다.
 */
export function buildCandidates(
  budget: number,
  excludeMonths: readonly number[] = [],
  today: string = todayKST(),
  avoidRanges: readonly AvoidRange[] = [],
): Candidate[] {
  const blocked = new Set(excludeMonths);
  const [from, to] = usableRange(today);
  // 피할 기간의 날짜는 평일·주말·공휴일 가리지 않고 연휴에 넣지 않는다
  const avoided = DAYS.map((d) => isAvoided(d, avoidRanges));
  const usable = DAYS.map((d, i) => !avoided[i] && (OFF[i] || (d >= from && d <= to && !blocked.has(monthOf(d)))));
  const out: Candidate[] = [];

  for (let s = 0; s < DAYS.length; s++) {
    // 앞날이 쉬는 날이면 앞에서 시작한 후보가 이미 포함한다. 앞날이 피할 기간이면 여기서 새로 시작한다
    if (s > 0 && OFF[s - 1] && !avoided[s - 1]) continue;
    const leaveDates: string[] = [];
    for (let e = s; e < DAYS.length; e++) {
      if (!usable[e]) break;
      if (!OFF[e]) {
        if (leaveDates.length >= budget) break;
        leaveDates.push(DAYS[e]);
      }
      if (e + 1 < DAYS.length && OFF[e + 1] && !avoided[e + 1]) continue;

      const start = DAYS[s];
      const end = DAYS[e];
      const totalDays = e - s + 1;
      if (totalDays < MIN_DAYS) continue;
      if (end < from || start > to) continue;
      out.push({ start, end, leaveDates: [...leaveDates], totalDays, leaveCount: leaveDates.length });
    }
  }
  return out;
}

export function compareLongest(a: Candidate, b: Candidate): number {
  return b.totalDays - a.totalDays || a.leaveCount - b.leaveCount || a.start.localeCompare(b.start);
}

function compareEfficient(a: Candidate, b: Candidate): number {
  return (
    b.totalDays * a.leaveCount - a.totalDays * b.leaveCount ||
    b.totalDays - a.totalDays ||
    a.start.localeCompare(b.start)
  );
}

/** 연차 쓰는 날이 전부 연휴가 표시되는 달(공휴일 기준) 안에 있으면 true */
function leaveInShownMonth(c: Candidate): boolean {
  const key = holidayMonthKey(c);
  return c.leaveDates.every((d) => d.startsWith(key));
}

/** 골고루 쉬기 순서: 효율 → 긴 쪽 → 연차가 표시되는 달 안에 있는 쪽 → 빠른 날짜 */
function compareEven(a: Candidate, b: Candidate): number {
  return (
    b.totalDays * a.leaveCount - a.totalDays * b.leaveCount ||
    b.totalDays - a.totalDays ||
    Number(leaveInShownMonth(b)) - Number(leaveInShownMonth(a)) ||
    a.start.localeCompare(b.start)
  );
}

/**
 * 골고루 쉬기: 한 달에 하나씩 고르고도 연차가 남으면, 연차 1개를 더 쓸 때 늘어나는 날이 큰 연휴부터 늘린다.
 * 늘린 연휴는 원래 연휴를 품고 같은 해 안이며 다른 연휴와 겹치지 않는다. 더 늘릴 수 없으면 멈춘다.
 */
export function spendLeftover(picked: readonly Candidate[], all: readonly Candidate[], budget: number, year: string): Candidate[] {
  const plans = [...picked];
  let left = budget - plans.reduce((n, c) => n + c.leaveCount, 0);
  while (left > 0) {
    let best: { i: number; to: Candidate; extra: number; gain: number } | null = null;
    plans.forEach((p, i) => {
      for (const u of all) {
        const extra = u.leaveCount - p.leaveCount;
        if (extra < 1 || extra > left || u.start > p.start || u.end < p.end) continue;
        if (!u.start.startsWith(year) || !u.end.startsWith(year)) continue;
        if (plans.some((o, j) => j !== i && u.start <= o.end && o.start <= u.end)) continue;
        const gain = u.totalDays - p.totalDays;
        const better =
          !best ||
          gain * best.extra > best.gain * extra ||
          (gain * best.extra === best.gain * extra && (gain > best.gain || (gain === best.gain && u.start < best.to.start)));
        if (better) best = { i, to: u, extra, gain };
      }
    });
    if (!best) break;
    const chosen: { i: number; to: Candidate; extra: number } = best;
    plans[chosen.i] = chosen.to;
    left -= chosen.extra;
  }
  return plans;
}

/** 정렬된 후보에서 날짜가 겹치지 않는 조합을 limit개까지 고른다 */
export function pickNonOverlapping(
  sorted: readonly Candidate[],
  limit: number,
  taken: readonly Candidate[] = [],
): Candidate[] {
  const picked: Candidate[] = [];
  for (const c of sorted) {
    if (picked.length >= limit) break;
    const clash = [...taken, ...picked].some((p) => c.start <= p.end && p.start <= c.end);
    if (!clash) picked.push(c);
  }
  return picked;
}

/**
 * 골고루 쉬기: 한 달에 연휴 하나씩, 날짜가 겹치지 않고 연차 합이 예산을 넘지 않게 limit개까지 고른다.
 * 정렬된 후보를 앞에서부터 보고, 이미 쓴 달(연휴 시작일 기준)이면 건너뛴다.
 */
export function pickOnePerMonth(sorted: readonly Candidate[], limit: number, budget: number): Candidate[] {
  const picked: Candidate[] = [];
  const months = new Set<string>();
  let used = 0;
  for (const c of sorted) {
    if (picked.length >= limit) break;
    if (used + c.leaveCount > budget) continue;
    if (months.has(holidayMonthKey(c))) continue;
    if (picked.some((p) => c.start <= p.end && p.start <= c.end)) continue;
    picked.push(c);
    months.add(holidayMonthKey(c));
    used += c.leaveCount;
  }
  return picked;
}

function isPreferred(c: Candidate, prefer: ReadonlySet<number>): boolean {
  let inPrefer = 0;
  let date = c.start;
  for (let i = 0; i < c.totalDays; i++) {
    if (prefer.has(monthOf(date))) inPrefer++;
    date = addDays(date, 1);
  }
  return inPrefer * 2 >= c.totalDays;
}

export function toPlan(c: Candidate, notPreferred = false): Plan {
  return {
    id: `${c.start}_${c.end}`,
    start: c.start,
    end: c.end,
    leaveDates: c.leaveDates,
    why: defaultWhy(c),
    ...(notPreferred ? { notPreferred: true } : {}),
  };
}

/** 칩과 조건으로 연휴 조합 상위 3개를 고른다. 날짜 계산은 전부 여기서 한다 */
/**
 * 반차를 연휴 바로 앞(오후 반차)·뒤(오전 반차) 평일에 붙인다. 하나당 0.5일을 더 쉰다.
 * 앞에서부터 조합을 보며 남은 반차가 다 떨어질 때까지 붙이고, 이미 다른 조합이 쓰는 날·휴일·주말·쓸 수 있는 기간 밖·제외한 달은 건너뛴다.
 */
export function attachHalves(
  plans: Plan[],
  half: number,
  excludeMonths: readonly number[],
  today: string = todayKST(),
  avoidRanges: readonly AvoidRange[] = [],
): Plan[] {
  if (half <= 0) return plans;
  const [from, to] = usableRange(today);
  let left = half;
  const taken = new Set<string>();
  const inAnyPlan = (d: string) => plans.some((p) => d >= p.start && d <= p.end);
  const usable = (d: string) =>
    d >= from && d <= to && !isOffDay(d) && !inAnyPlan(d) && !taken.has(d) && !excludeMonths.includes(monthOf(d)) && !isAvoided(d, avoidRanges);
  return plans.map((plan) => {
    const halfDates: string[] = [];
    for (const d of [addDays(plan.start, -1), addDays(plan.end, 1)]) {
      if (left > 0 && usable(d)) {
        halfDates.push(d);
        taken.add(d);
        left -= 1;
      }
    }
    if (halfDates.length === 0) return plan;
    const next = { ...plan, halfDates: halfDates.sort() };
    // 기본 문구("연차 N개로 M일 쉬어요")는 반차가 붙은 값으로 다시 만든다. AI가 쓴 이유는 그대로 둔다
    return plan.why === defaultWhy(plan) ? { ...next, why: defaultWhy(next) } : next;
  });
}

function recommendRaw({ leave, chips, conditions }: RecommendInput): Plan[] {
  const budget = usableLeave(leave, conditions.keepLeave);
  let cands = buildCandidates(budget, conditions.excludeMonths, todayKST(), conditions.avoidRanges ?? []);
  const all = cands;
  // 연차는 해마다 초기화되므로 골고루 쉬기는 한 해 안에서만 쉰다. 해는 쓸 수 있는 첫날의 해(기본 2027)
  const year = usableRange(todayKST())[0].slice(0, 4);

  if (chips.includes("골고루 쉬기")) {
    cands = cands.filter((c) => c.totalDays <= EVEN_MAX_DAYS && c.leaveCount >= 1 && firstHoliday(c) !== undefined && c.start.startsWith(year) && c.end.startsWith(year));
  }
  if (chips.includes("주말 붙이기")) {
    cands = cands.filter((c) => weekday(c.start) === 6 && weekday(c.end) === 0);
  }

  const sortChip = [...chips].reverse().find((c) => (SORT_CHIPS as readonly string[]).includes(c));
  const byEfficiency = sortChip === "연차 아끼기";
  if (byEfficiency) cands = cands.filter((c) => c.leaveCount >= 1);
  const even = chips.includes("골고루 쉬기");
  // 골고루 쉬기는 연차 1개당 많이 쉬는 짧은 연휴부터 골라 남은 연차를 나눠 쓴다
  cands.sort(even ? compareEven : byEfficiency ? compareEfficient : compareLongest);

  const prefer = new Set(conditions.preferMonths.filter((m) => !conditions.excludeMonths.includes(m)));
  if (prefer.size === 0) {
    if (even) {
      // 달마다 하나씩 남은 연차까지 나눠 쓰고, 보여 줄 때는 달 순서로 놓는다
      return spendLeftover(pickOnePerMonth(cands, EVEN_MAX_PLANS, budget), all, budget, year)
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((c) => toPlan(c));
    }
    return pickNonOverlapping(cands, PLAN_COUNT).map((c) => toPlan(c));
  }

  const preferred = cands.filter((c) => isPreferred(c, prefer));
  const others = cands.filter((c) => !isPreferred(c, prefer));
  const preferredPicks = pickNonOverlapping(preferred, PLAN_COUNT);

  if (preferredPicks.length >= PLAN_COUNT) {
    const head = preferredPicks.slice(0, PLAN_COUNT - 1);
    const [alt] = pickNonOverlapping(others, 1, head);
    const longestPreferred = Math.max(...preferredPicks.map((c) => c.totalDays));
    if (alt && alt.totalDays >= longestPreferred + PREFER_MARGIN_DAYS) {
      return [...head.map((c) => toPlan(c)), toPlan(alt, true)];
    }
    return preferredPicks.map((c) => toPlan(c));
  }

  const fill = pickNonOverlapping(others, PLAN_COUNT - preferredPicks.length, preferredPicks);
  return [...preferredPicks.map((c) => toPlan(c)), ...fill.map((c) => toPlan(c, true))];
}

/** 골고루 쉬기는 한 달에 하나씩, 조합들의 연차 합이 남은 연차(비상용 제외)를 넘지 않게 앞에서부터 고른다 */
function recommendBase(input: RecommendInput): Plan[] {
  const plans = recommendRaw(input);
  if (!input.chips.includes("골고루 쉬기")) return plans;
  const budget = usableLeave(input.leave, input.conditions.keepLeave);
  const kept: Plan[] = [];
  const months = new Set<string>();
  let used = 0;
  for (const p of plans) {
    if (used + p.leaveDates.length > budget) continue;
    if (months.has(holidayMonthKey(p))) continue;
    kept.push(p);
    months.add(holidayMonthKey(p));
    used += p.leaveDates.length;
  }
  // 보여 줄 때는 달 순서로 놓는다
  return kept.sort((a, b) => a.start.localeCompare(b.start));
}

/** 보여 줄 순서: 날짜가 가까운 연휴부터. 선호하는 달이 아닌 조합은 맨 뒤에 둔다 */
export function sortByDate<T extends { start: string; notPreferred?: boolean }>(plans: T[]): T[] {
  return [...plans].sort((a, b) => Number(!!a.notPreferred) - Number(!!b.notPreferred) || a.start.localeCompare(b.start));
}

/**
 * 연휴 조합을 고르고, 반차가 있으면 연휴 앞뒤에 붙인다.
 * 어떤 조합을 뽑을지(길이·효율 순)와 반차를 어디에 붙일지는 순위대로 정하고, 마지막에 날짜순으로 늘어놓는다.
 */
export function recommend(input: RecommendInput): Plan[] {
  const ranked = attachHalves(recommendBase(input), input.half ?? 0, input.conditions.excludeMonths, todayKST(), input.conditions.avoidRanges ?? []).map((p, i) => ({ ...p, rank: i + 1 }));
  return sortByDate(ranked);
}
