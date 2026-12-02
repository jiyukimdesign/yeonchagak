// 카카오톡 공유. SDK는 components/KakaoInit.tsx가 불러온다.

interface KakaoSdk {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share: { sendDefault: (template: Record<string, unknown>) => void };
}

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

export const KAKAO_SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";

/**
 * 문구와 버튼으로 된 카카오톡 메시지를 보낸다(주소는 화면에 보이지 않는다).
 * SDK가 준비되지 않았거나 실패하면 false를 돌려줘서 다른 공유 방법으로 넘어가게 한다.
 */
export function shareToKakao(text: string, url: string): boolean {
  const kakao = window.Kakao;
  if (!kakao?.isInitialized()) return false;
  try {
    kakao.Share.sendDefault({
      objectType: "text",
      text,
      link: { mobileWebUrl: url, webUrl: url },
      buttonTitle: "같이 맞춰보기",
    });
    return true;
  } catch {
    return false;
  }
}
