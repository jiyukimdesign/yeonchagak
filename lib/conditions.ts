/** 추가 조건 칩. AI 없이 코드가 그대로 계산에 쓴다 */
export interface ConditionOption {
  label: string;
  /** 쓰지 않고 남겨둘 연차 수 */
  keepLeave?: number;
  /** 되도록 쉬고 싶은 달 */
  preferMonths?: number[];
}

export const CONDITION_OPTIONS: readonly ConditionOption[] = [
  { label: "1개는 비상용으로 남겨줘", keepLeave: 1 },
  { label: "여름에 쉬고 싶어", preferMonths: [6, 7, 8] },
  { label: "가을에 쉬고 싶어", preferMonths: [9, 10, 11] },
  { label: "연말에 쉬고 싶어", preferMonths: [12] },
];

export const CONDITION_LABELS = CONDITION_OPTIONS.map((o) => o.label);

/** 고른 칩 이름들을 계산에 쓰는 값으로 바꾼다 */
export function resolveConditions(selected: readonly string[]): {
  keepLeave: number;
  preferMonths: number[];
} {
  const chosen = CONDITION_OPTIONS.filter((o) => selected.includes(o.label));
  return {
    keepLeave: chosen.reduce((sum, o) => sum + (o.keepLeave ?? 0), 0),
    preferMonths: [...new Set(chosen.flatMap((o) => o.preferMonths ?? []))].sort((a, b) => a - b),
  };
}
