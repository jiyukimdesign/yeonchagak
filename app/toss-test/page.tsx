"use client";

import { useEffect, useRef, useState } from "react";
import { notFound } from "next/navigation";
import { buildIcs } from "@/lib/ics";
import { googleCalendarUrl } from "@/lib/calendarLinks";
import { examplePlan } from "@/lib/example";
import { IS_TOSS_TEST } from "@/lib/toss";

// 실기기 확인용 임시 화면. TOSS_TEST=1로 만든 토스 빌드에서만 보인다(출시 빌드에는 파일째 빠진다)
const sdk = () => import("@apps-in-toss/web-framework");

const toBase64 = (text: string) => btoa(unescape(encodeURIComponent(text)));

export default function TossTestPage() {
  if (!IS_TOSS_TEST) notFound();
  const [log, setLog] = useState<string[]>([]);
  const [backOn, setBackOn] = useState(false);
  const unsub = useRef<(() => void) | null>(null);
  const backCount = useRef(0);

  const say = (msg: string) => setLog((l) => [`${new Date().toLocaleTimeString()} ${msg}`, ...l].slice(0, 30));
  const run = (name: string, fn: () => Promise<unknown> | unknown) => async () => {
    try {
      const r = await fn();
      say(`${name} ok${r === undefined ? "" : ` ${String(r)}`}`);
    } catch (e) {
      say(`${name} 실패: ${e instanceof Error ? `${e.name} ${e.message}` : String(e)}`);
    }
  };

  const plan = examplePlan();
  useEffect(() => () => unsub.current?.(), []);

  const toggleBack = async () => {
    if (unsub.current) {
      unsub.current();
      unsub.current = null;
      setBackOn(false);
      say("backEvent 구독 해제 (뒤로가기 = 기본 동작)");
      return;
    }
    const { graniteEvent } = await sdk();
    unsub.current = graniteEvent.addEventListener("backEvent", {
      onEvent: () => {
        backCount.current += 1;
        say(`backEvent ${backCount.current}회 (기본 동작은 막힘)`);
      },
      onError: (e: unknown) => say(`backEvent 오류 ${String(e)}`),
    });
    setBackOn(true);
    say("backEvent 구독 시작");
  };

  const btn = "w-full rounded-xl bg-[#3B6CF6] py-3 text-[15px] font-semibold text-white active:opacity-80";
  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-white px-4 pb-10 pt-12">
     <div className="mx-auto max-w-[480px] space-y-2.5">
      <h1 className="text-[20px] font-bold">앱인토스 실기기 테스트</h1>
      {!plan && <p>예시 일정을 못 만들었어요</p>}
      <button className={btn} onClick={run(".ics 저장", async () => {
        if (!plan) throw new Error("no plan");
        const { saveBase64Data } = await sdk();
        await saveBase64Data({ data: toBase64(buildIcs(plan)), fileName: `yeonchagak-${plan.start}.ics`, mimeType: "text/calendar" });
      })}>.ics 저장</button>
      <button className={btn} onClick={run("구글 캘린더 열기", async () => {
        if (!plan) throw new Error("no plan");
        const { openURL } = await sdk();
        await openURL(googleCalendarUrl(plan));
      })}>구글 캘린더 열기</button>
      <button className={btn} onClick={run("일정 복사", async () => {
        if (!plan) throw new Error("no plan");
        const { Clipboard } = await sdk();
        await Clipboard.setText(`연차각 ${plan.start}~${plan.end}`);
      })}>일정 복사</button>
      <button className={btn} onClick={run("진입 URL", async () => {
        const { Environment } = await sdk();
        say(`location.search = ${window.location.search || "(빈 값)"}`);
        say(`location.href = ${window.location.href}`);
        return `initialURL = ${Environment.initialURL}`;
      })}>진입 URL 보기</button>
      <button className={btn} onClick={toggleBack}>뒤로가기 테스트: {backOn ? "구독 중 (눌러서 해제)" : "꺼짐 (눌러서 구독)"}</button>
      <ul className="space-y-1 break-all rounded-xl bg-[#F2F4F6] p-3 text-[12px] text-[#4E5968]">
        {log.length === 0 ? <li>결과가 여기에 나와요</li> : log.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
     </div>
    </div>
  );
}
