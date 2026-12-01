import { MAX_LEAVE } from "./invite";
import type { Plan } from "./types";

export const CHIP_OPTIONS = ["최대한 길게", "연차 아끼기", "해외여행", "주말 붙이기"] as const;
export const MAX_CONDITION = 200;

export interface PlanRequest {
  leave: number;
  chips: string[];
  condition: string;
}

export interface PlanResponse {
  plans: Plan[];
  /** 조건을 해석한 한 줄 요약. 조건이 없으면 null */
  note: string | null;
  /** 초대 링크에 담을 제외 달 */
  excludeMonths: number[];
  /** 조건 텍스트를 반영하지 못했는지. 토스트를 띄우는 기준 */
  conditionIgnored: boolean;
}

/** 요청 본문을 검증하고 범위를 보정한다. 형식이 틀리면 null */
export function parsePlanRequest(body: unknown): PlanRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { leave, chips, condition } = body as Record<string, unknown>;

  if (typeof leave !== "number" || !Number.isInteger(leave) || leave < 0 || leave > MAX_LEAVE) {
    return null;
  }
  if (!Array.isArray(chips)) return null;
  if (condition !== undefined && typeof condition !== "string") return null;

  const allowed: readonly string[] = CHIP_OPTIONS;
  return {
    leave,
    chips: [...new Set(chips.filter((c): c is string => typeof c === "string" && allowed.includes(c)))],
    condition: (condition ?? "").trim().slice(0, MAX_CONDITION),
  };
}
