import { describe, expect, it } from "vitest";
import { buildInviteUrl } from "../lib/invite";

describe("테스트 모드 파라미터", () => {
  it("초대 링크에 test·ab가 붙지 않는다", () => {
    const url = new URL(buildInviteUrl("https://x.app", 8, [3], "/invite"));
    expect([...url.searchParams.keys()]).toEqual(["leave", "ex"]);
  });
});
