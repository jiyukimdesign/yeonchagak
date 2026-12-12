import { type AvoidRange, normalizeRanges } from "./avoid";
import { MAX_LEAVE } from "./invite";
import type { Plan } from "./types";

export const CHIP_OPTIONS = ["최대한 길게", "연차 아끼기", "골고루 쉬기", "주말 붙이기"] as const;
export const MAX_CONDITION = 200;
export const MAX_HALF = 10;

export interface PlanRequest {
  leave: number;
  /** 반차 개수(0~MAX_HALF). 연휴 앞뒤에 붙여 0.5일씩 더 쉰다 */
  half?: number;
  chips: string[];
  condition: string;
  /** 사용자가 직접 고른 피하고 싶은 달(1~12). AI 없이도 적용한다 */
  excludeMonths: number[];
  /** 칩으로 고른 조건: 남겨둘 연차 수와 선호 달. AI 없이도 적용한다 */
  keepLeave: number;
  preferMonths: number[];
  /** 피하고 싶은 기간(최대 3개). 이 날짜가 들어가는 연휴는 뺀다 */
  avoidRanges?: AvoidRange[];
}

export interface PlanResponse {
  plans: Plan[];
  /** 조건을 해석한 한 줄 요약. 조건이 없으면 null */
  note: string | null;
  /** 초대 링크에 담을 제외 달 */
  excludeMonths: number[];
  /** 초대 링크에 담을 피할 기간 */
  avoidRanges: AvoidRange[];
  /** 조건 텍스트를 반영하지 못했는지. 토스트를 띄우는 기준 */
  conditionIgnored: boolean;
}

function toMonths(value: unknown[] | undefined): number[] {
  const months = (value ?? []).filter(
    (m): m is number => typeof m === "number" && Number.isInteger(m) && m >= 1 && m <= 12,
  );
  return [...new Set(months)].sort((a, b) => a - b);
}

/** 요청 본문을 검증하고 범위를 보정한다. 형식이 틀리면 null */
export function parsePlanRequest(body: unknown): PlanRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { leave, half, chips, condition, excludeMonths, keepLeave, preferMonths, avoidRanges } = body as Record<string, unknown>;

  if (typeof leave !== "number" || !Number.isInteger(leave) || leave < 0 || leave > MAX_LEAVE) {
    return null;
  }
  if (half !== undefined && (typeof half !== "number" || !Number.isInteger(half))) return null;
  if (!Array.isArray(chips)) return null;
  if (condition !== undefined && typeof condition !== "string") return null;
  if (excludeMonths !== undefined && !Array.isArray(excludeMonths)) return null;
  if (preferMonths !== undefined && !Array.isArray(preferMonths)) return null;
  if (avoidRanges !== undefined && !Array.isArray(avoidRanges)) return null;
  if (keepLeave !== undefined && (typeof keepLeave !== "number" || !Number.isInteger(keepLeave))) return null;

  const allowed: readonly string[] = CHIP_OPTIONS;
  return {
    leave,
    half: Math.min(Math.max(half ?? 0, 0), MAX_HALF),
    chips: [...new Set(chips.filter((c): c is string => typeof c === "string" && allowed.includes(c)))],
    condition: (condition ?? "").trim().slice(0, MAX_CONDITION),
    excludeMonths: toMonths(excludeMonths),
    keepLeave: Math.min(Math.max(keepLeave ?? 0, 0), leave),
    preferMonths: toMonths(preferMonths),
    avoidRanges: normalizeRanges(avoidRanges ?? []).ranges,
  };
}
