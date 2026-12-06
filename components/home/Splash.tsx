"use client";

import { useEffect, useState } from "react";
import { Black_Han_Sans } from "next/font/google";

const DURATION_MS = 2400;

const blackHan = Black_Han_Sans({ subsets: ["latin"], weight: "400", display: "swap", preload: false });

// 값은 시안(Splash.dc.html)을 그대로 따른다. 시안은 무한 반복이지만 앱에서는 한 번만(2.4초) 재생한다
const KEYFRAMES = `
@keyframes ycg-fall{0%{transform:translateY(-156px);opacity:0}12%{opacity:1}52%{transform:translateY(0) scaleY(1)}58%{transform:translateY(4px) scaleY(.86)}66%{transform:translateY(0) scaleY(1)}100%{transform:translateY(0);opacity:1}}
@keyframes ycg-trail{0%,10%{opacity:0}20%,45%{opacity:1}55%,100%{opacity:0}}
@keyframes ycg-slot{0%,50%{opacity:1}56%,100%{opacity:0}}
@keyframes ycg-clear{0%,58%{opacity:0;transform:translateX(-50%) scale(.9)}66%,100%{opacity:1;transform:translateX(-50%) scale(1)}}
@keyframes ycg-row{0%,58%{box-shadow:0 0 0 0 rgba(127,211,175,0)}66%{box-shadow:0 0 0 6px rgba(127,211,175,.55)}100%{box-shadow:0 0 0 0 rgba(127,211,175,0)}}
@media (prefers-reduced-motion: reduce){.ycg-anim{animation:none!important}}
`;

const BLOCK = <span className="h-11 rounded-[10px] bg-white shadow-[inset_0_-5px_0_#C9CDD6]" />;

/** 스플래시 "마지막 한 칸": 들어올 때마다 2.4초 보여 주고 사라진다 */
export default function Splash() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), DURATION_MS);
    return () => clearTimeout(timer);
  }, []);
  if (done) return null;

  return (
    <div role="status" className="fixed inset-0 z-50 flex flex-col items-center bg-[#5C6070] px-6 pb-12 text-white">
      <style>{KEYFRAMES}</style>
      <div className="flex flex-1 flex-col items-center justify-center gap-7">
        <div aria-hidden className="relative h-[200px] w-[252px]">
          <span
            className="ycg-anim absolute left-[104px] top-[156px] size-11 origin-bottom rounded-[10px] bg-[#DFF5EC] shadow-[inset_0_-5px_0_#7FD3AF]"
            style={{ animation: "ycg-fall 2.4s cubic-bezier(.5,0,.75,0) both" }}
          />
          <span
            className="ycg-anim absolute left-[116px] top-[60px] h-9 w-1 rounded-sm bg-[#7FD3AF]"
            style={{ animation: "ycg-trail 2.4s linear both" }}
          />
          <span
            className="ycg-anim absolute left-[132px] top-[70px] h-6 w-1 rounded-sm bg-[#7FD3AF]"
            style={{ animation: "ycg-trail 2.4s linear both" }}
          />
          <span
            className={`ycg-anim absolute left-1/2 top-[112px] whitespace-nowrap text-sm tracking-[0.12em] text-[#7FD3AF] ${blackHan.className}`}
            // translate 클래스 대신 transform을 써야 키프레임의 translateX와 겹치지 않는다
            style={{ transform: "translateX(-50%)", animation: "ycg-clear 2.4s ease-out both" }}
          >
            LINE CLEAR
          </span>
          <div
            className="ycg-anim absolute bottom-0 left-0 grid w-[252px] grid-cols-5 gap-2 rounded-xl"
            style={{ animation: "ycg-row 2.4s ease-out both" }}
          >
            {BLOCK}
            {BLOCK}
            <span
              className="ycg-anim box-border h-11 rounded-[10px] border-2 border-dashed !border-[#9AA0AE]"
              style={{ animation: "ycg-slot 2.4s linear both" }}
            />
            {BLOCK}
            {BLOCK}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <p className={`text-5xl leading-none ${blackHan.className}`}>연차각</p>
          <p className="text-base text-[#E1E4EA]">연차 블록, 끼울 자리 찾는 중</p>
        </div>
      </div>
      <span className="text-xs text-[#C9CDD6]">2027~2028년 공휴일 기준</span>
    </div>
  );
}
