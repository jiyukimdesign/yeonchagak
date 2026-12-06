import TossInvite from "@/components/toss/TossInvite";
import { parseInvite } from "@/lib/invite";

interface Props {
  searchParams: Promise<{ leave?: string | string[]; ex?: string | string[] }>;
}

export default async function TossInvitePage({ searchParams }: Props) {
  const { leave, ex } = await searchParams;
  const host = parseInvite(leave, ex);
  return <TossInvite hostLeave={host.leave} hostExclude={host.excludeMonths} invalid={host.invalid} />;
}
