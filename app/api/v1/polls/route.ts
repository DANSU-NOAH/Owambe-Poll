import { dbError, ok, preflight, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { createPollSchema, linksFor, listHostPolls, requirePoll } from "@/lib/polls";

export const OPTIONS = preflight;

/** GET /api/v1/polls: the caller's polls (host only). */
export const GET = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const origin = new URL(req.url).origin;
  const polls = await listHostPolls(supabase, user.id);
  return ok(
    polls.map((p) => ({ ...p, links: linksFor(origin, p.code) })),
    { meta: { count: polls.length } },
  );
});

/** POST /api/v1/polls: create a poll. owner_id and code are filled in by the database. */
export const POST = route(async (req) => {
  const { supabase } = await requireUser(req);
  const body = createPollSchema.parse(await readJson(req));
  const origin = new URL(req.url).origin;

  const { data: poll, error } = await supabase
    .from("polls")
    .insert({ question: body.question })
    .select("id, code")
    .single();
  if (error) throw dbError(error);

  const { error: optErr } = await supabase
    .from("options")
    .insert(body.options.map((label, position) => ({ poll_id: poll.id, label, position })));
  if (optErr) {
    await supabase.from("polls").delete().eq("id", poll.id); // no half-made polls
    throw dbError(optErr);
  }

  const created = await requirePoll(supabase, poll.code);
  return ok({ ...created, links: linksFor(origin, created.code) }, { status: 201 });
});

