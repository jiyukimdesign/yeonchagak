import type { DayKind } from "@/lib/calendar";

/** 달력 칸 규칙(슬레이트 판 위): 연차 = 연한 민트 블록, 공휴일·연휴 속 주말 = 흰 블록, 연휴 밖 = 점선 빈 칸 */
export const DAY_CLASS: Record<DayKind, string> = {
  leave: "tile tile-pink",
  // 반차: 왼쪽 반은 민트(쉬는 반나절), 오른쪽 반은 흰색
  half: "tile tile-pink !bg-[linear-gradient(90deg,var(--color-pink-soft)_50%,#ffffff_50%)]",
  holiday: "tile tile-white",
  weekend: "tile tile-white",
  outside: "slot text-white/40",
};
