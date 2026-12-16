import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { LivePoll } from "@/components/LivePoll";
import { createClient } from "@/lib/supabase/server";
import { getPollByCode, hasVoted } from "@/lib/polls";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const poll = await getPollByCode(await createClient(), code).catch(() => null);
  return { title: poll?.question ?? "Poll not found" };
}

export default async function VotePage({ params }: Props) {
  const { code } = await params;
  const supabase = await createClient();
  const poll = await getPollByCode(supabase, code);
  if (!poll) notFound();

  const voterId = (await cookies()).get("voter_id")?.value;
  const voted = await hasVoted(supabase, poll.id, voterId);

  return (
    <div className="mx-auto max-w-xl">
      <div className="card p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Poll {poll.code.toUpperCase()}</p>
        <h1 className="mb-6 mt-2 text-balance text-2xl font-bold tracking-tight sm:text-3xl">{poll.question}</h1>
        <LivePoll initial={poll} initialVoted={voted} mode="vote" />
      </div>
      <p className="mt-4 text-center text-sm text-muted">
        <Link href={`/p/${poll.code}/present`} className="underline-offset-4 hover:underline">Open the big-screen view</Link>
      </p>
    </div>
  );
}
