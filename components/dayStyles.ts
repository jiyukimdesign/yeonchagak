import type { DayKind } from "@/lib/calendar";

/** 달력 칸 규칙: 연차 = 검정, 공휴일·연휴 속 주말 = 연한 빨강 + 빨간 테두리, 연휴 밖 = 회색 */
export const DAY_CLASS: Record<DayKind, string> = {
  leave: "border border-ink bg-ink text-white",
  holiday: "border border-accent bg-tint text-ink",
  weekend: "border border-accent bg-tint text-ink",
  outside: "border border-transparent bg-gray-100 text-gray-500",
};
