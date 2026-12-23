import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { OPTIONS, POST } from "../app/api/plan/route";

const req = (method: string, origin?: string, body?: unknown) =>
  new NextRequest("http://localhost/api/plan", {
    method,
    headers: { ...(origin ? { origin } : {}), "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

describe("/api/plan CORS", () => {
  it("토스 origin의 preflight는 그 origin을 허용한다", () => {
    for (const o of ["https://yeonchagak.apps.tossmini.com", "https://yeonchagak.private-apps.tossmini.com"]) {
      const res = OPTIONS(req("OPTIONS", o));
      expect(res.status).toBe(204);
      expect(res.headers.get("access-control-allow-origin")).toBe(o);
      expect(res.headers.get("access-control-allow-methods")).toBe("POST, OPTIONS");
      expect(res.headers.get("access-control-allow-headers")).toBe("Content-Type");
      expect(res.headers.get("vary")).toBe("Origin");
    }
  });
  it("목록에 없는 origin과 origin 없는 요청에는 허용 헤더를 주지 않는다", async () => {
    expect(OPTIONS(req("OPTIONS", "https://evil.example")).headers.get("access-control-allow-origin")).toBeNull();
    expect(OPTIONS(req("OPTIONS")).headers.get("access-control-allow-origin")).toBeNull();
    // 요청 형식이 틀려도(400) 같은 규칙이다
    const bad = await POST(req("POST", undefined, { nope: 1 }));
    expect(bad.status).toBe(400);
    expect(bad.headers.get("access-control-allow-origin")).toBeNull();
  });
  it("POST 오류 응답에도 토스 origin이면 허용 헤더가 붙는다", async () => {
    const o = "https://yeonchagak.private-apps.tossmini.com";
    const res = await POST(req("POST", o, { nope: 1 }));
    expect(res.status).toBe(400);
    expect(res.headers.get("access-control-allow-origin")).toBe(o);
  });
});
