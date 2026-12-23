import { describe, expect, it } from "vitest";
import { parseSchemeQuery } from "../lib/toss";

describe("토스 진입 주소 쿼리", () => {
  it("실서비스 일반 쿼리", () => {
    const q = parseSchemeQuery("intoss://yeonchagak/invite?leave=15&ex=5,6&av=20270322-20270409");
    expect(q.get("leave")).toBe("15");
    expect(q.get("ex")).toBe("5,6");
    expect(q.get("av")).toBe("20270322-20270409");
  });
  it("테스트 스킴 queryParams JSON", () => {
    const q = parseSchemeQuery(`intoss-private://yeonchagak?_deploymentId=abc&queryParams=${encodeURIComponent('{"leave":"15","ex":"5"}')}`);
    expect(q.get("leave")).toBe("15");
    expect(q.get("ex")).toBe("5");
  });
  it("숫자 값과 두 번 인코딩된 JSON", () => {
    const once = encodeURIComponent('{"leave":15}');
    expect(parseSchemeQuery(`intoss-private://yeonchagak?queryParams=${once}`).get("leave")).toBe("15");
    expect(parseSchemeQuery(`intoss-private://yeonchagak?queryParams=${encodeURIComponent(once)}`).get("leave")).toBe("15");
  });
  it("쿼리가 없거나 깨지면 빈 값", () => {
    expect(parseSchemeQuery("intoss://yeonchagak").has("leave")).toBe(false);
    expect(parseSchemeQuery("intoss-private://x?queryParams=%7Bbad").has("leave")).toBe(false);
  });
});
