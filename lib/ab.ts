import { forcedVariant, isTestMode } from "./testMode";

/** A: 1단계부터 시작, B: 예시 카드부터 시작, none: 실험에 안 넣는 방문(초대 링크 등) */
export type Variant = "A" | "B" | "none";

const KEY = "ycg_ab";
let assigned: "A" | "B" | null = null;

/**
 * 이 기기의 그룹. 첫 방문에 50:50으로 정해 localStorage에 저장하고 이후엔 같은 그룹이다.
 * 테스트 기기는 저장하지 않고 ?ab=A|B(없으면 A)를 쓴다. 초대 화면과 테트리스 화면은 실험 밖이라 none이다.
 */
export function getVariant(): Variant {
  if (typeof window === "undefined") return "A";
  const path = window.location.pathname;
  if (path.startsWith("/invite") || path.startsWith("/green")) return "none";
  if (isTestMode()) return forcedVariant() ?? "A";
  if (assigned) return assigned;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "A" || saved === "B") return (assigned = saved);
    assigned = Math.random() < 0.5 ? "A" : "B";
    localStorage.setItem(KEY, assigned);
  } catch {
    assigned ??= "A"; // 저장소를 못 쓰면 이번 방문만 A
  }
  return assigned;
}
