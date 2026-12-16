import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CreatePollForm } from "@/components/CreatePollForm";
import { PollCard } from "@/components/PollCard";
import { createClient } from "@/lib/supabase/server";
import { listHostPolls } from "@/lib/polls";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  const polls = await listHostPolls(supabase, data.user.id);
  const totalVotes = polls.reduce((n, p) => n + p.totalVotes, 0);
  const openCount = polls.filter((p) => p.isOpen).length;

  const stats = [
    { label: "Polls", value: polls.length },
    { label: "Open now", value: openCount },
    { label: "Total votes", value: totalVotes },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your polls</h1>
        <p className="mt-1 text-muted">Signed in as {data.user.email}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className="text-3xl font-extrabold tabular-nums">{s.value}</p>
            <p className="text-xs font-medium text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <CreatePollForm />
        <div className="space-y-4">
          {polls.length === 0 ? (
            <div className="card p-10 text-center text-muted">No polls yet. Make your first one on the left.</div>
          ) : (
            polls.map((p) => <PollCard key={p.id} poll={p} />)
          )}
        </div>
      </div>
    </div>
  );
}
