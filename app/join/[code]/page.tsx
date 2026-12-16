import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JoinOptions } from "@/components/JoinOptions";
import { createClient } from "@/lib/supabase/server";
import { getPollByCode } from "@/lib/polls";

type Props = { params: Promise<{ code: string }> };

export const metadata: Metadata = { title: "You're invited to a poll" };

/**
 * The page behind the shared invite link. It does NOT show the poll or its results:
 * guests choose to scan the QR code or click through to the poll.
 */
export default async function JoinPage({ params }: Props) {
  const { code } = await params;
  const poll = await getPollByCode(await createClient(), code);
  if (!poll) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <p className="mx-auto mb-3 inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
          You&apos;re invited to vote
        </p>
        <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{poll.question}</h1>
        <p className="mt-2 text-muted">Choose how you want to join this poll.</p>
      </div>
      <JoinOptions code={poll.code} isOpen={poll.isOpen} />
    </div>
  );
}
