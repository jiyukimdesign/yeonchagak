"use client";

import { useEffect, useState } from "react";
import { CALENDAR_OPTIONS, type CalendarTarget } from "@/lib/calendarLinks";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  /** 고른 캘린더로 보낸다. 안내 문구를 돌려주면 선택창을 닫지 않고 그 문구를 보여 준다 */
  onPick: (target: CalendarTarget) => string | void;
  onClose: () => void;
}

/** "캘린더에 담기"를 누르면 아래에서 올라오는 캘린더 선택창 */
export default function CalendarSheet({ open, onPick, onClose }: Props) {
  const [notice, setNotice] = useState<string | null>(null);

  // 선택창을 닫으면 안내를 지워서 다음에 열 때 목록부터 보이게 한다
  useEffect(() => {
    if (!open) setNotice(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="캘린더 선택"
        className="reveal absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] space-y-3 rounded-t-panel bg-white p-4 pb-6"
      >
        {notice ? (
          <div className="space-y-4" role="status">
            <p className="px-1 text-base font-bold">일정 파일을 받았어요</p>
            <p className="px-1 text-sm leading-relaxed text-gray-600">{notice}</p>
            <Button type="button" variant="accent" size="cta" autoFocus onClick={onClose} className="w-full !py-3.5">
              확인
            </Button>
          </div>
        ) : (
          <>
            <p className="px-1 pb-1 text-base font-bold">어느 캘린더에 담을까요?</p>
            {CALENDAR_OPTIONS.map((o, i) => (
              <Button
                key={o.target}
                type="button"
                variant="line"
                size="cta"
                autoFocus={i === 0}
                onClick={() => {
                  const message = onPick(o.target);
                  if (message) setNotice(message);
                  else onClose();
                }}
                className="w-full justify-between !py-3.5"
              >
                <span>{o.label}</span>
                <span className="text-xs font-normal text-gray-500">{o.hint}</span>
              </Button>
            ))}
            <Button type="button" variant="ink" size="cta" onClick={onClose} className="w-full !py-3.5">
              닫기
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
