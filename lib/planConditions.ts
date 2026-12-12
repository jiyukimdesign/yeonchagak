import type { PlanRequest } from "./api";
import { type AvoidRange, rangeLabel } from "./avoid";
import { resolveConditions } from "./conditions";
import { DEFAULT_LEAVE } from "./invite";

/** 사용자가 고른 조건 전부. 온보딩과 "조건 바꾸기"가 이 값 하나로 같은 계산을 부른다 */
export interface PlanConditions {
  leave: number;
  half: number;
  /** 쉬는 방식 칩 */
  style: string[];
  /** 추가 조건 칩 */
  extras: string[];
  avoidMonths: number[];
  avoidRanges: AvoidRange[];
}

export const DEFAULT_CONDITIONS: PlanConditions = {
  leave: DEFAULT_LEAVE,
  half: 0,
  style: [],
  extras: [],
  avoidMonths: [],
  avoidRanges: [],
};

export type ConditionField = "leave" | "half" | "style" | "avoid";

export const FIELD_LABEL: Record<ConditionField, string> = {
  leave: "남은 연차",
  half: "반차",
  style: "쉬는 방식",
  avoid: "피할 때",
};

export function toRequest(c: PlanConditions): PlanRequest {
  return {
    leave: c.leave,
    half: c.half,
    chips: c.style,
    condition: "",
    excludeMonths: c.avoidMonths,
    avoidRanges: c.avoidRanges,
    ...resolveConditions(c.extras),
  };
}

const sameList = <T,>(a: readonly T[], b: readonly T[]) => a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");

/** 두 조건에서 값이 다른 항목. 칩 순서나 고른 순서가 달라도 같은 값이면 같다고 본다 */
export function changedFields(from: PlanConditions, to: PlanConditions): ConditionField[] {
  const out: ConditionField[] = [];
  if (from.leave !== to.leave) out.push("leave");
  if (from.half !== to.half) out.push("half");
  if (!sameList(from.style, to.style) || !sameList(from.extras, to.extras)) out.push("style");
  const rangeKey = (r: AvoidRange) => `${r.start}~${r.end}`;
  if (!sameList(from.avoidMonths, to.avoidMonths) || !sameList(from.avoidRanges.map(rangeKey), to.avoidRanges.map(rangeKey))) out.push("avoid");
  return out;
}

/** 피할 때 항목들을 글로: 달은 "4월", 기간은 "3월 22일(월) – 4월 9일(금)" */
export function avoidItems(c: Pick<PlanConditions, "avoidMonths" | "avoidRanges">): string[] {
  return [...[...c.avoidMonths].sort((a, b) => a - b).map((m) => `${m}월`), ...c.avoidRanges.map(rangeLabel)];
}

/** 조건 바꾸기 화면에서 "피할 때" 줄의 값: "없음" 또는 "첫 항목 외 N개" */
export function avoidSummary(c: Pick<PlanConditions, "avoidMonths" | "avoidRanges">): string {
  const items = avoidItems(c);
  if (items.length === 0) return "없음";
  return items.length === 1 ? items[0] : `${items[0]} 외 ${items.length - 1}개`;
}

/** 다시 잰 결과 위 배너의 "바뀐 점" 한 줄 */
export function changeSummary(from: PlanConditions, to: PlanConditions): string {
  const fields = changedFields(from, to);
  if (fields.length !== 1) return `${fields.map((f) => FIELD_LABEL[f]).join(" · ")} 바뀜`;
  switch (fields[0]) {
    case "leave":
      return `남은 연차 · ${from.leave}개 → ${to.leave}개`;
    case "half":
      return `반차 · ${from.half === 0 ? "없음" : `${from.half}개`} → ${to.half === 0 ? "없음" : `${to.half}개`}`;
    case "style":
      return `쉬는 방식 · ${to.style.join(", ") || "바뀜"}`;
    case "avoid": {
      const before = new Set(avoidItems(from));
      const added = avoidItems(to).filter((i) => !before.has(i));
      const removed = avoidItems(from).filter((i) => !new Set(avoidItems(to)).has(i));
      if (added.length > 0 && removed.length === 0) return `피할 때 추가 · ${added.join(", ")}`;
      if (removed.length > 0 && added.length === 0) return `피할 때 뺌 · ${removed.join(", ")}`;
      return "피할 때 바뀜";
    }
  }
}

/** "이전 결과"를 보여 줄 때 배너 한 줄: 새 조건과 다른 항목의 이전 값 */
export function prevSummary(prev: PlanConditions, current: PlanConditions): string {
  const fields = changedFields(current, prev);
  if (fields.length !== 1) return `${fields.map((f) => FIELD_LABEL[f]).join(" · ")} 이전 값`;
  switch (fields[0]) {
    case "leave":
      return `남은 연차 · ${prev.leave}개`;
    case "half":
      return `반차 · ${prev.half === 0 ? "없음" : `${prev.half}개`}`;
    case "style":
      return `쉬는 방식 · ${prev.style.join(", ") || "고르지 않음"}`;
    case "avoid":
      return `피할 때 · ${avoidSummary(prev)}`;
  }
}
