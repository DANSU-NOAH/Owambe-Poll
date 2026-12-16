import { ApiError, dbError, ok, preflight, readJson, route } from "@/lib/api";
import { clientFor } from "@/lib/auth";
import { linksFor, requirePoll, voteSchema } from "@/lib/polls";

type Ctx = { params: Promise<{ code: string }> };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const OPTIONS = preflight;

/**
 * POST /api/v1/polls/{code}/votes: public.
 * The server mints a random voter_id cookie on the first vote. The database enforces
 * one vote per (poll, voter) and rejects votes on closed polls (row-level security).
 */
export const POST = route<Ctx>(async (req, { params }) => {
  const { code } = await params;
  const { optionId } = voteSchema.parse(await readJson(req));
  const { supabase } = await clientFor(req);

  const poll = await requirePoll(supabase, code);
  if (!poll.options.some((o) => o.id === optionId)) {
    throw new ApiError(422, "invalid_option", "That option does not belong to this poll.");
  }

  const existing = req.cookies.get("voter_id")?.value;
  const voterId = existing && UUID_RE.test(existing) ? existing : crypto.randomUUID();

  const { error } = await supabase
    .from("votes")
    .insert({ poll_id: poll.id, option_id: optionId, voter_id: voterId });
  if (error) throw dbError(error);

  const updated = await requirePoll(supabase, code);
  const res = ok({ ...updated, links: linksFor(new URL(req.url).origin, code) }, { status: 201 });
  res.cookies.set("voter_id", voterId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
});
