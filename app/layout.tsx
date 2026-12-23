import type { Metadata, Viewport } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import AmplitudeInit from "@/components/AmplitudeInit";
import TestBadge from "@/components/TestBadge";
import KakaoInit from "@/components/KakaoInit";
import { cn } from "@/lib/utils";
import { IS_TOSS, IS_TOSS_TEST } from "@/lib/toss";
import TossEntry from "@/components/TossEntry";
import TossTestLink from "@/components/TossTestLink";

const noto = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
  variable: "--font-noto",
});

// 주아체: 단계 제목과 결과 제목에 쓴다
const jua = Jua({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-jua",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yeoncha-gak.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "연차각",
  description: "남은 연차로 가장 길게 쉬는 2027~2028년 연휴 조합을 짜 드려요",
  // 카카오톡 등에 링크를 보냈을 때 나오는 미리보기 제목·설명. 대표 이미지는 쓰지 않는다
  openGraph: {
    title: "연차각 | 같이 쉬는 연차, 맞춰봐요",
    description: "남은 연차로 가장 길게 쉬는 2027~2028년 연휴 조합을 짜 드려요",
    siteName: "연차각",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-target={IS_TOSS ? "toss" : undefined} className={cn("font-sans", noto.variable, jua.variable)}>
      <body className="font-sans">
        <main className="mx-auto min-h-screen w-full max-w-[480px] px-4 pb-24 pt-8 lg:max-w-[1080px] lg:px-10 lg:pt-8">
          {children}
        </main>
        {!IS_TOSS && <Analytics />}
        <AmplitudeInit />
        <KakaoInit />
        <TestBadge />
        {IS_TOSS && <TossEntry />}
        {IS_TOSS_TEST && <TossTestLink />}
      </body>
    </html>
  );
}
