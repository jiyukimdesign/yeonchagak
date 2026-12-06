import { vi } from "vitest";

// 계산은 "오늘 이후"만 쓰므로, 테스트 결과가 날짜에 따라 달라지지 않게 날짜를 고정한다
vi.useFakeTimers({ toFake: ["Date"] });
vi.setSystemTime(new Date("2026-12-06T03:00:00Z"));
