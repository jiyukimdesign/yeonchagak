"use client";

import { useEffect, useMemo, useRef } from "react";
import { EXAMPLE, examplePlan } from "@/lib/example";
import { track } from "@/lib/track";
import { Card } from "./TossResult";
import { HINT, PRIMARY, SUB, TITLE } from "./theme";

/** B 그룹 첫 화면: 서비스 소개와 예시 결과 카드를 먼저 보여 주고, 버튼을 누르면 1단계로 간다 */
export default function TossExample({ onStart }: { onStart: () => void }) {
  const plan = useMemo(examplePlan, []);
  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return; // 개발 모드(StrictMode)에서 두 번 부르지 않게
    viewed.current = true;
    track("example_viewed");
  }, []);
  if (!plan) return null;
  return (
    <>
      {/* 제목·보조 문장 클래스는 A 1단계(TossFlow)와 같다. 진행 막대가 없어서 그 자리(h-10)는 빼고 위로 붙인다 */}
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        <h1 className={`${TITLE} mt-6 pl-1.5`}>연차를 넣으면 가장 길게 쉬는 날을 찾아 드려요</h1>
        <p className={`${SUB} mt-2 pl-1.5`}>2027~2028년 공휴일 기준으로 계산해요</p>
        {/* 안내 문구는 카드에 붙이고, 남는 세로 공간은 이 영역 아래(버튼 위)에 생긴다 */}
        <div className="mt-8">
          <div className="rounded-[20px] border border-yg-line bg-white px-4 pb-5 pt-4 shadow-[0_8px_24px_rgba(25,31,40,0.06)]">
            <span className="mb-2 inline-block rounded-md bg-yg-primary-weak px-2 py-0.5 text-[12px] font-bold text-yg-primary-strong">예시</span>
            <Card plan={plan} play index={0} total={0} label="" basicLeave={false} example />
          </div>
          <p className={`${HINT} mt-2 pl-1.5`}>
            기본 연차 {EXAMPLE.leave}개, {EXAMPLE.chips[0]}로 계산한 예시예요
          </p>
        </div>
      </div>
      <div className="pt-2">
        <button
          type="button"
          className={PRIMARY}
          onClick={() => {
            track("example_cta_clicked");
            onStart();
          }}
        >
          내 연차로 재 보기
        </button>
      </div>
    </>
  );
}
