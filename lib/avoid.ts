import { diffDays, longDate } from "./calendar";

/** 피하고 싶은 기간. 시작·끝 날짜를 모두 포함한다(YYYY-MM-DD) */
export interface AvoidRange {
  start: string;
  end: string;
}

export const MAX_AVOID_RANGES = 3;
export const AVOID_MIN = "2027-01-01";
export const AVOID_MAX = "2028-12-31";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function isRange(r: unknown): r is AvoidRange {
  if (typeof r !== "object" || r === null) return false;
  const { start, end } = r as Record<string, unknown>;
  return isDate(start) && isDate(end) && start >= AVOID_MIN && end <= AVOID_MAX && start <= end;
}

/** 올바른 기간만 남겨 시작일 순으로 놓고 3개까지만 자른다. 범위를 벗어난 값이 있었는지도 알려 준다 */
export function normalizeRanges(list: readonly unknown[]): { ranges: AvoidRange[]; invalid: boolean } {
  const valid = list.filter(isRange).map((r) => ({ start: r.start, end: r.end }));
  valid.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
  return { ranges: valid.slice(0, MAX_AVOID_RANGES), invalid: valid.length !== list.length || valid.length > MAX_AVOID_RANGES };
}

export function isAvoided(date: string, ranges: readonly AvoidRange[]): boolean {
  return ranges.some((r) => date >= r.start && date <= r.end);
}

export function rangeDays(r: AvoidRange): number {
  return diffDays(r.start, r.end) + 1;
}

/** "3월 22일(월) ~ 4월 9일(금)" */
export function rangeLabel(r: AvoidRange): string {
  return `${longDate(r.start)} ~ ${longDate(r.end)}`;
}

/**
 * 날짜 시트 요약 줄의 날짜: 같은 달 "5월 5일(수) ~ 12일(수)", 다른 달 "5월 28일(금) ~ 6월 3일(목)",
 * 다른 해 "2027년 12월 30일(목) ~ 2028년 1월 2일(일)", 하루면 "5월 5일(수)"
 */
export function rangeSummary(r: AvoidRange): string {
  if (r.start === r.end) return longDate(r.start);
  const [y1, m1] = [r.start.slice(0, 4), r.start.slice(5, 7)];
  const [y2, m2] = [r.end.slice(0, 4), r.end.slice(5, 7)];
  if (y1 !== y2) return `${y1}년 ${longDate(r.start)} ~ ${y2}년 ${longDate(r.end)}`;
  // 같은 달이면 끝 날짜에서 "N월 "을 뺀다
  const end = m1 === m2 ? longDate(r.end).replace(/^\d+월 /, "") : longDate(r.end);
  return `${longDate(r.start)} ~ ${end}`;
}

/** "2027년" 또는 두 해에 걸치면 "2027~2028년" */
export function rangeYear(r: AvoidRange): string {
  const a = r.start.slice(0, 4);
  const b = r.end.slice(0, 4);
  return a === b ? `${a}년` : `${a}~${b}년`;
}

const compact = (iso: string) => iso.replaceAll("-", "");
const expand = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;

/** 초대 링크용: "20270322-20270409,20271220-20280105" */
export function encodeRanges(ranges: readonly AvoidRange[]): string {
  return ranges.map((r) => `${compact(r.start)}-${compact(r.end)}`).join(",");
}

export function decodeRanges(text: string | undefined): { ranges: AvoidRange[]; invalid: boolean } {
  if (!text) return { ranges: [], invalid: false };
  const parsed = text.split(",").map((part) => {
    const m = /^(\d{8})-(\d{8})$/.exec(part.trim());
    return m ? { start: expand(m[1]), end: expand(m[2]) } : null;
  });
  const result = normalizeRanges(parsed.filter((p) => p !== null));
  return { ranges: result.ranges, invalid: result.invalid || parsed.includes(null) };
}
