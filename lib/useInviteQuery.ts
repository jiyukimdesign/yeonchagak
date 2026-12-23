"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { initialQuery, IS_TOSS } from "./toss";

type Query = { get(key: string): string | null };

/** 초대 화면이 읽는 쿼리. 웹은 주소창, 토스는 진입 주소(initialURL). 토스에서 읽는 동안은 null */
export function useInviteQuery(): Query | null {
  const web = useSearchParams();
  const [toss, setToss] = useState<Query | null>(null);
  useEffect(() => {
    if (IS_TOSS) void initialQuery().then(setToss, () => setToss(new URLSearchParams()));
  }, []);
  return IS_TOSS ? toss : web;
}
