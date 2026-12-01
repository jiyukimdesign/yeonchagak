import type { Metadata, Viewport } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import AmplitudeInit from "@/components/AmplitudeInit";
import { cn } from "@/lib/utils";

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

export const metadata: Metadata = {
  title: "연차각",
  description: "남은 연차로 가장 길게 쉬는 2027년 연휴 조합을 짜 드려요",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={cn("font-sans", noto.variable, jua.variable)}>
      <body className="font-sans">
        <main className="mx-auto min-h-screen w-full max-w-[480px] px-4 pb-24 pt-8 lg:max-w-[1080px] lg:px-10 lg:pt-8">
          {children}
        </main>
        <Analytics />
        <AmplitudeInit />
      </body>
    </html>
  );
}
