/** 피드백 팝업: 한 사람에게 한 번만 보인다. 닫거나 보내면 localStorage에 적어 다시 안 띄운다 */
const KEY = "yeonchagak:feedback_done";
export const MAX_COMMENT = 300;

export type Rating = "good" | "soso" | "bad";

export const RATINGS: readonly { value: Rating; emoji: string; label: string }[] = [
  { value: "good", emoji: "😀", label: "좋았어요" },
  { value: "soso", emoji: "😐", label: "그저 그래요" },
  { value: "bad", emoji: "🙁", label: "아쉬워요" },
];

/** localStorage를 못 쓰는 환경(사생활 보호 모드 등)이면 이미 답한 것으로 보고 띄우지 않는다 */
export function feedbackDone(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== null;
  } catch {
    return true;
  }
}

export function markFeedbackDone(): void {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // 저장하지 못해도 화면 동작에는 영향이 없다
  }
}

export function clampComment(text: string): string {
  return text.trim().slice(0, MAX_COMMENT);
}
