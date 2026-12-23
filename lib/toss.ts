import { buildIcs } from "./ics";
import { buildInviteUrl } from "./invite";
import type { AvoidRange } from "./avoid";
import type { Plan } from "./types";

/** 토스 미니앱 번들로 빌드했는지. scripts/build-toss.sh가 켠다 */
export const IS_TOSS = process.env.NEXT_PUBLIC_BUILD_TARGET === "toss";
/** 실기기 테스트 화면(/toss-test)을 넣었는지. 출시 빌드에서는 꺼진다 */
export const IS_TOSS_TEST = IS_TOSS && process.env.NEXT_PUBLIC_TOSS_TEST === "1";

/** 친구 초대(공유 링크). 토스 첫 출시에서는 숨긴다: intoss:// 공유는 출시 전에는 테스트할 수 없다 */
export const CAN_INVITE = !IS_TOSS;

/** 콘솔에 등록한 앱 이름. apps-in-toss.config.ts의 appName과 같아야 한다 */
const APP_NAME = "yeonchagak";

const sdk = () => import("@apps-in-toss/web-framework");
const toBase64 = (text: string) => btoa(unescape(encodeURIComponent(text)));

/** 일정 파일 저장 뒤 안내. 디자인 확정 후 안내 화면으로 바꾼다 */
export const ICS_SAVED_NOTICE = "일정 파일을 저장했어요";

/** 토스 안에서는 서버(/api/ics)도 파일 내려받기도 없어서 SDK로 일정 파일(.ics)을 저장한다 */
export const icsFileName = (plans: readonly Plan[]) => `yeonchagak-${plans[0].start}${plans.length > 1 ? "-all" : ""}.ics`;

export async function saveIcs(plans: readonly Plan[]): Promise<void> {
  const { saveBase64Data } = await sdk();
  await saveBase64Data({
    data: toBase64(buildIcs(plans)),
    fileName: icsFileName(plans),
    mimeType: "text/calendar",
  });
}

/** 토스 공유 링크를 만들어 공유 시트로 보낸다. 링크는 intoss://yeonchagak/invite?leave=..&ex=..&av=.. */
export async function shareInvite(message: string, leave: number, excludeMonths: number[], avoidRanges: AvoidRange[]): Promise<void> {
  const { Share } = await sdk();
  const path = buildInviteUrl(`intoss://${APP_NAME}`, leave, excludeMonths, "/invite", avoidRanges);
  const link = await Share.createLink({ path });
  await Share.sendMessage({ message: `${message} ${link}` });
}

/**
 * 진입 주소(Environment.initialURL)의 쿼리를 읽는다. 두 모양이 다 온다:
 * 실서비스 intoss://yeonchagak/invite?leave=15, 테스트 intoss-private://…?queryParams=<URL 인코딩 JSON>
 */
export function parseSchemeQuery(url: string): URLSearchParams {
  const out = new URLSearchParams();
  const at = url.indexOf("?");
  if (at < 0) return out;
  for (const [key, value] of new URLSearchParams(url.slice(at + 1).split("#")[0])) {
    if (key !== "queryParams") {
      out.set(key, value);
      continue;
    }
    // 두 번 인코딩돼 오는 경우를 위해 한 번 더 풀어 본다
    for (const text of [value, safeDecode(value)]) {
      try {
        const obj: unknown = JSON.parse(text);
        if (obj && typeof obj === "object") for (const [k, v] of Object.entries(obj)) out.set(k, String(v));
        break;
      } catch {
        // 다음 후보로
      }
    }
  }
  return out;
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function initialQuery(): Promise<URLSearchParams> {
  const { Environment } = await sdk();
  return parseSchemeQuery(Environment.initialURL);
}

export const errorText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e)).slice(0, 80);
