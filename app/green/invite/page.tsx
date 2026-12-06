import { parseInvite } from "@/lib/invite";
import InviteClient from "./InviteClient";

interface Props {
  searchParams: Promise<{ leave?: string | string[]; ex?: string | string[] }>;
}

export default async function InvitePage({ searchParams }: Props) {
  const { leave, ex } = await searchParams;
  const host = parseInvite(leave, ex);

  return (
    <InviteClient hostLeave={host.leave} hostExclude={host.excludeMonths} invalid={host.invalid} />
  );
}
