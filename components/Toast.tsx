"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** rise가 true면 토스트가 아래에서 위로 올라오며 나타난다(기본은 그냥 나타남) */
export function useToast(duration = 2400, rise = false) {
  const [message, setMessage] = useState<string | null>(null);
  /** 제목 아래 보조 설명. 있으면 토스 안내용 어두운 카드 모양으로 보인다 */
  const [detail, setDetail] = useState<string | undefined>(undefined);
  // 같은 문구를 다시 띄워도 애니메이션이 다시 돌도록 번호를 키로 쓴다
  const [count, setCount] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(
    (next: string, nextDetail?: string) => {
      clearTimeout(timer.current);
      setMessage(next);
      setDetail(nextDetail);
      setCount((n) => n + 1);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const toast = message ? (
    <div
      key={count}
      role="status"
      style={rise ? { animation: "toast-rise 260ms ease-out both" } : undefined}
      className={
        detail
          ? "fixed bottom-6 left-1/2 z-50 w-[calc(100%-32px)] max-w-[448px] -translate-x-1/2 rounded-[14px] bg-[#191F28] px-5 py-3.5 text-left shadow-lg motion-reduce:!animate-none"
          : "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-lg motion-reduce:!animate-none"
      }
    >
      {/* 가운데 맞춤은 -translate-x-1/2(translate 속성)가 맡는다. 여기서는 transform만 써서 겹치지 않게 한다 */}
      {rise && <style>{"@keyframes toast-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}"}</style>}
      {detail ? (
        <>
          <p className="text-[14px] font-bold text-white">{message}</p>
          <p className="mt-0.5 text-[12px] text-[#B0B8C1]">{detail}</p>
        </>
      ) : (
        message
      )}
    </div>
  ) : null;

  return { toast, show };
}
