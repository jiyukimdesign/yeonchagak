// 테스트 기기 표시. ?test=1이면 이 기기를 테스트 기기로 저장하고, ?test=0이면 해제한다.
// 테스트 기기에서는 Amplitude를 초기화하지 않아 이벤트가 하나도 나가지 않는다.

const KEY = "ycg_test_mode";
const DEVICE_KEY = "ycg_test_device_id";

let cached: boolean | null = null;

/** 주소의 test 파라미터를 반영한 뒤 테스트 기기인지 돌려준다. 브라우저 밖에서는 항상 false */
export function isTestMode(): boolean {
  if (typeof window === "undefined") return false;
  if (cached !== null) return cached;
  try {
    const url = new URL(window.location.href);
    const flag = url.searchParams.get("test");
    if (flag === "1") localStorage.setItem(KEY, "1");
    else if (flag === "0") localStorage.removeItem(KEY);
    if (flag !== null) {
      // 주소창에 남겨 두면 그 주소를 그대로 복사해 보낼 때 test가 딸려 간다
      url.searchParams.delete("test");
      window.history.replaceState(window.history.state, "", url);
    }
    cached = localStorage.getItem(KEY) === "1";
  } catch {
    cached = false; // 저장소를 못 쓰면 일반 모드
  }
  return cached;
}

/** 테스트 모드에서만 ?ab=A|B로 화면을 강제로 고른다. A/B 자체는 아직 없고, 붙일 때 이 값을 먼저 본다 */
export function forcedVariant(): "A" | "B" | null {
  if (!isTestMode()) return null;
  const ab = new URLSearchParams(window.location.search).get("ab");
  return ab === "A" || ab === "B" ? ab : null;
}

/** 이 기기의 id. 이미 Amplitude를 쓴 기기면 그 device_id를, 아니면 테스트용 id를 만든다 */
export function testDeviceId(): string {
  try {
    for (const part of document.cookie.split("; ")) {
      if (!part.startsWith("AMP_") || part.startsWith("AMP_MKTG") || part.startsWith("AMP_TEST")) continue;
      const json = JSON.parse(atob(decodeURIComponent(part.slice(part.indexOf("=") + 1))));
      if (typeof json.deviceId === "string") return json.deviceId;
    }
  } catch {
    // 쿠키 형식이 달라도 아래 id로 넘어간다
  }
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}
