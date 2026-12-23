"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** 토스 번들에서만 보이는 임시 진입 버튼. 실기기 테스트 화면(/toss-test)으로 간다 */
export default function TossTestLink() {
  if (usePathname() === "/toss-test") return null;
  return (
    <Link href="/toss-test" className="fixed right-2 top-2 z-50 rounded-md bg-black/70 px-2 py-0.5 text-[11px] text-white">
      기능 테스트
    </Link>
  );
}
