import { ok, preflight, route } from "@/lib/api";
import { clientFor } from "@/lib/auth";
import { requirePoll } from "@/lib/polls";

type Ctx = { params: Promise<{ code: string }> };

export const OPTIONS = preflight;

export const GET = route<Ctx>(async (req, { params }) => {
  const { code } = await params;
  const { supabase } = await clientFor(req);
  const poll = await requirePoll(supabase, code);
  return ok({
    code: poll.code,
    isOpen: poll.isOpen,
    totalVotes: poll.totalVotes,
    options: poll.options.map((o) => ({
      ...o,
      percent: poll.totalVotes ? Math.round((o.votes / poll.totalVotes) * 100) : 0,
    })),
  });
});
