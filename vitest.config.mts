import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // 라우트 파일이 "@/..."로 가져오는 것을 테스트에서도 풀기 위한 별칭
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { setupFiles: ["./__tests__/setup.ts"] },
});
