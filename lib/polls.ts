import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError, dbError } from "@/lib/api";

export const CODE_RE = /^[a-f0-9]{6}$/;

export const createPollSchema = z.object({
  question: z.string().trim().min(1, "Question is required").max(120, "Max 120 characters"),
  options: z
    .array(z.string().trim().min(1, "Option cannot be empty").max(60, "Max 60 characters"))
    .min(2, "At least 2 options")
    .max(8, "At most 8 options"),
});

export const updatePollSchema = z.object({ isOpen: z.boolean() });
export const voteSchema = z.object({ optionId: z.coerce.number().int().positive() });

export type PollOption = { id: number; label: string; position: number; votes: number };
export type Poll = {
  id: number;
  code: string;
  question: string;
  isOpen: boolean;
  createdAt: string;
  totalVotes: number;
  options: PollOption[];
};

type PollRow = { id: number; code: string; question: string; is_open: boolean; created_at: string };
type ResultRow = { poll_id: number; option_id: number; label: string; position: number; votes: number };

export function toPoll(row: PollRow, results: ResultRow[]): Poll {
  const options = results
    .filter((r) => r.poll_id === row.id)
    .sort((a, b) => a.position - b.position || a.option_id - b.option_id)
    .map((r) => ({ id: r.option_id, label: r.label, position: r.position, votes: r.votes }));
  return {
    id: row.id,
    code: row.code,
    question: row.question,
    isOpen: row.is_open,
    createdAt: row.created_at,
    totalVotes: options.reduce((n, o) => n + o.votes, 0),
    options,
  };
}

/** Fetch one poll with live results. Returns null when the code is unknown. */
export async function getPollByCode(supabase: SupabaseClient, code: string): Promise<Poll | null> {
  if (!CODE_RE.test(code)) return null;
  const { data: row, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("code", code)
    .maybeSingle();
  if (error) throw dbError(error);
  if (!row) return null;
  const { data: results, error: rErr } = await supabase
    .from("poll_results")
    .select("poll_id, option_id, label, position, votes")
    .eq("poll_id", row.id);
  if (rErr) throw dbError(rErr);
  return toPoll(row, results ?? []);
}

export async function requirePoll(supabase: SupabaseClient, code: string): Promise<Poll> {
  const poll = await getPollByCode(supabase, code);
  if (!poll) throw new ApiError(404, "poll_not_found", `No poll exists with code "${code}".`);
  return poll;
}

/** Polls owned by the logged-in host (RLS lets everyone read, so filter by owner). */
export async function listHostPolls(supabase: SupabaseClient, ownerId: string): Promise<Poll[]> {
  const { data: rows, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw dbError(error);
  if (!rows?.length) return [];
  const { data: results, error: rErr } = await supabase
    .from("poll_results")
    .select("poll_id, option_id, label, position, votes")
    .in("poll_id", rows.map((r) => r.id));
  if (rErr) throw dbError(rErr);
  return rows.map((r) => toPoll(r, results ?? []));
}

export async function hasVoted(supabase: SupabaseClient, pollId: number, voterId?: string) {
  if (!voterId) return false;
  const { data } = await supabase
    .from("votes")
    .select("id")
    .eq("poll_id", pollId)
    .eq("voter_id", voterId)
    .maybeSingle();
  return Boolean(data);
}

/** Absolute links for a poll, given the request origin. */
export function linksFor(origin: string, code: string) {
  return {
    self: `${origin}/api/v1/polls/${code}`,
    results: `${origin}/api/v1/polls/${code}/results`,
    vote: `${origin}/p/${code}`,
    present: `${origin}/p/${code}/present`,
  };
}
