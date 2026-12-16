import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LivePoll } from "@/components/LivePoll";
import { QrCard } from "@/components/QrCard";
import { createClient } from "@/lib/supabase/server";
import { getPollByCode } from "@/lib/polls";

type Props = { params: Promise<{ code: string }> };

export const metadata: Metadata = { title: "Present" };

export default async function PresentPage({ params }: Props) {
  const { code } = await params;
  const poll = await getPollByCode(await createClient(), code);
  if (!poll) notFound();

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
      <section className="card p-8 sm:p-10">
        <h1 className="mb-8 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">{poll.question}</h1>
        <LivePoll initial={poll} initialVoted={true} mode="present" />
      </section>
      <aside className="lg:sticky lg:top-24">
        <QrCard code={poll.code} size={240} />
      </aside>
    </div>
  );
}
