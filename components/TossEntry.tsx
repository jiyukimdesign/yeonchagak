"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { initialQuery } from "@/lib/toss";

/** 토스 번들 전용. 초대 링크로 들어왔으면(진입 주소에 leave·ex·av) 첫 화면 대신 초대 화면으로 보낸다. 앱을 연 첫 한 번만 본다 */
export default function TossEntry() {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (path !== "/") return;
    void initialQuery().then((q) => {
      if (["leave", "ex", "av"].some((k) => q.has(k))) router.replace("/invite");
    });
    // 처음 한 번만. 이후 화면 이동으로 다시 보내지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
