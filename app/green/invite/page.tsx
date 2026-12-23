"use client";

import { Suspense } from "react";
import { parseInvite } from "@/lib/invite";
import { useInviteQuery } from "@/lib/useInviteQuery";
import InviteClient from "./InviteClient";

function Invite() {
  const sp = useInviteQuery();
  if (!sp) return null;
  const host = parseInvite(sp.get("leave") ?? undefined, sp.get("ex") ?? undefined, sp.get("av") ?? undefined);
  return <InviteClient hostLeave={host.leave} hostExclude={host.excludeMonths} invalid={host.invalid} />;
}

export default function InvitePage() {
  return (
    <Suspense>
      <Invite />
    </Suspense>
  );
}
