import TossInvite from "@/components/toss/TossInvite";
import { parseInvite } from "@/lib/invite";

interface Props {
  searchParams: Promise<{ leave?: string | string[]; ex?: string | string[]; av?: string | string[] }>;
}

export default async function TossInvitePage({ searchParams }: Props) {
  const { leave, ex, av } = await searchParams;
  const host = parseInvite(leave, ex, av);
  return <TossInvite hostLeave={host.leave} hostExclude={host.excludeMonths} hostAvoid={host.avoidRanges} invalid={host.invalid} />;
}
