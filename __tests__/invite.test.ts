import { describe, expect, it } from "vitest";
import { buildInviteUrl } from "../lib/invite";

describe("buildInviteUrl", () => {
  it("기본 경로는 /invite", () => {
    expect(buildInviteUrl("http://x", 8, [6])).toBe("http://x/invite?leave=8&ex=6");
  });
  it("시안용 경로를 넘길 수 있다", () => {
    expect(buildInviteUrl("http://x", 8, [6], "/green/invite")).toBe("http://x/green/invite?leave=8&ex=6");
  });
});
