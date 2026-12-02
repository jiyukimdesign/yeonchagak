import type { DayKind } from "@/lib/calendar";

/** 달력 칸 규칙(슬레이트 판 위): 연차 = 연한 민트 블록, 공휴일·연휴 속 주말 = 흰 블록, 연휴 밖 = 점선 빈 칸 */
export const DAY_CLASS: Record<DayKind, string> = {
  leave: "tile tile-pink",
  // 반차: 쉬는 반나절 쪽이 민트. 기본은 왼쪽(연휴 뒤 오전), 연휴 앞 오후는 HALF_FRONT_CLASS를 쓴다
  half: "tile tile-pink !bg-[linear-gradient(90deg,var(--color-pink-soft)_50%,#ffffff_50%)]",
  holiday: "tile tile-white",
  weekend: "tile tile-white",
  outside: "slot text-white/40",
};

/** 연휴 앞에 붙는 반차: 오른쪽 반이 민트 */
export const HALF_FRONT_CLASS = "tile tile-pink !bg-[linear-gradient(90deg,#ffffff_50%,var(--color-pink-soft)_50%)]";
