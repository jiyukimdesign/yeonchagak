"use client";

import { useEffect, useRef, useState } from "react";
import { isTestMode, testDeviceId } from "@/lib/testMode";

/** 테스트 기기에서만 보이는 구석 뱃지. 길게 누르면 device_id를 보여 준다 */
export default function TestBadge() {
  const [on, setOn] = useState(false);
  const [id, setId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setOn(isTestMode()), []);
  if (!on) return null;

  const start = () => {
    timer.current = setTimeout(() => setId((cur) => (cur ? null : testDeviceId())), 600);
  };
  const cancel = () => clearTimeout(timer.current);

  return (
    <div
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed left-2 top-2 z-50 max-w-[calc(100vw-1rem)] select-none rounded-md bg-black/70 px-2 py-0.5 text-[11px] text-white"
    >
      테스트{id && <span className="ml-1 select-text break-all font-mono">{id}</span>}
    </div>
  );
}
