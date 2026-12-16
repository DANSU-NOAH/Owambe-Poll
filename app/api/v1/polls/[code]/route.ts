import { ApiError, dbError, noContent, ok, preflight, readJson, route } from "@/lib/api";
import { clientFor, requireUser } from "@/lib/auth";
import { linksFor, requirePoll, updatePollSchema } from "@/lib/polls";

type Ctx = { params: Promise<{ code: string }> };

export const OPTIONS = preflight;

/** GET /api/v1/polls/{code}: public. */
export const GET = route<Ctx>(async (req, { params }) => {
  const { code } = await params;
  const { supabase } = await clientFor(req);
  const poll = await requirePoll(supabase, code);
  return ok({ ...poll, links: linksFor(new URL(req.url).origin, poll.code) });
});

/** Confirms the caller hosts this poll: 404 if missing, 403 if someone else's. */
async function requireHost(req: Parameters<typeof requireUser>[0], code: string) {
  const { supabase, user } = await requireUser(req);
  await requirePoll(supabase, code);
  const { data } = await supabase.from("polls").select("owner_id").eq("code", code).single();
  if (data?.owner_id !== user.id) {
    throw new ApiError(403, "forbidden", "Only the host of this poll can do that.");
  }
  return supabase;
}

/** PATCH /api/v1/polls/{code}: open or close. */
export const PATCH = route<Ctx>(async (req, { params }) => {
  const { code } = await params;
  const supabase = await requireHost(req, code);
  const body = updatePollSchema.parse(await readJson(req));
  const { error } = await supabase.from("polls").update({ is_open: body.isOpen }).eq("code", code);
  if (error) throw dbError(error);
  const poll = await requirePoll(supabase, code);
  return ok({ ...poll, links: linksFor(new URL(req.url).origin, poll.code) });
});

/** DELETE /api/v1/polls/{code}: remove a poll and its votes. */
export const DELETE = route<Ctx>(async (req, { params }) => {
  const { code } = await params;
  const supabase = await requireHost(req, code);
  const { error } = await supabase.from("polls").delete().eq("code", code);
  if (error) throw dbError(error);
  return noContent();
});
