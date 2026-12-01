/** 추가 조건 추천 문구. AI 조건 해석(excludeMonths, keepLeave, preferMonths)이 읽을 수 있는 표현만 쓴다 */
export const CONDITION_SUGGESTIONS = [
  "6월은 빼줘",
  "1개는 비상용으로 남겨줘",
  "가을에 쉬고 싶어",
  "여름에 쉬고 싶어",
  "연말에 쉬고 싶어",
] as const;

/** 이미 들어 있으면 지우고, 없으면 쉼표로 이어 붙인다. 최대 글자 수를 넘으면 그대로 둔다 */
export function toggleSuggestion(condition: string, suggestion: string, max: number): string {
  if (condition.includes(suggestion)) {
    return condition
      .replace(suggestion, "")
      .replace(/,\s*,/g, ",")
      .replace(/^[\s,]+|[\s,]+$/g, "");
  }
  const base = condition.trim();
  const next = base ? `${base}, ${suggestion}` : suggestion;
  return next.length > max ? condition : next;
}
