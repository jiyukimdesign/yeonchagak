"use client";

import { Suspense } from "react";
import TossInvite from "@/components/toss/TossInvite";
import { parseInvite } from "@/lib/invite";
import { useInviteQuery } from "@/lib/useInviteQuery";

// 정적 내보내기라 서버에서 쿼리를 못 읽는다. 브라우저에서 읽는다
function Invite() {
  const sp = useInviteQuery();
  if (!sp) return null;
  const host = parseInvite(sp.get("leave") ?? undefined, sp.get("ex") ?? undefined, sp.get("av") ?? undefined);
  return <TossInvite hostLeave={host.leave} hostExclude={host.excludeMonths} hostAvoid={host.avoidRanges} invalid={host.invalid} />;
}

export default function TossInvitePage() {
  return (
    <Suspense>
      <Invite />
    </Suspense>
  );
}
