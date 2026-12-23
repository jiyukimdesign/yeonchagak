import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  // shortcut: appName은 임시값. 콘솔에 등록한 이름과 같아야 업로드된다
  appName: "yeonchagak",
  // 3.x에서 deprecated지만 getAppsInTossGlobals 호환용으로 남아 있다
  brand: { primaryColor: "#3B6CF6" },
  permissions: [{ name: "clipboard", access: "write" }],
  webBundleDir: "out",
});
