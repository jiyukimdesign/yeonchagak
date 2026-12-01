import type { DayKind } from "@/lib/calendar";

/** 달력 칸 규칙(슬레이트 판 위): 연차 = 연한 민트 블록, 공휴일·연휴 속 주말 = 흰 블록, 연휴 밖 = 점선 빈 칸 */
export const DAY_CLASS: Record<DayKind, string> = {
  leave: "tile tile-pink",
  holiday: "tile tile-white",
  weekend: "tile tile-white",
  outside: "slot text-white/40",
};
