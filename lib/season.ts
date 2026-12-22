export type Season = "봄" | "여름" | "가을" | "겨울";

const seasonOfMonth = (m: number): Season => (m >= 3 && m <= 5 ? "봄" : m <= 8 && m >= 6 ? "여름" : m >= 9 && m <= 11 ? "가을" : "겨울");

/** 연휴 기간 안 날짜가 가장 많은 계절. 같으면 먼저 오는 계절. 3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울 */
export function seasonOf(range: { start: string; end: string }): Season {
  const counts = new Map<Season, number>();
  for (let t = Date.parse(range.start + "T00:00:00Z"); t <= Date.parse(range.end + "T00:00:00Z"); t += 86_400_000) {
    const s = seasonOfMonth(new Date(t).getUTCMonth() + 1);
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  let best: Season = "겨울";
  let max = -1;
  for (const [s, n] of counts) if (n > max) [best, max] = [s, n];
  return best;
}
