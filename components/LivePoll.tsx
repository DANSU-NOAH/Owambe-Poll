"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Poll } from "@/lib/polls";
import { Results } from "@/components/Results";

type Props = { initial: Poll; initialVoted: boolean; mode: "vote" | "present" };

export function LivePoll({ initial, initialVoted, mode }: Props) {
  const [poll, setPoll] = useState<Poll>(initial);
  const [voted, setVoted] = useState(initialVoted);
  const [choice, setChoice] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/polls/${initial.code}`, { cache: "no-store" });
      if (res.ok) setPoll((await res.json()).data);
    } catch {}
  }, [initial.code]);

  // Live bars: Realtime tells us a vote landed, then we re-read the results.
  // A slow poll is the safety net (and picks up open/closed changes).
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`poll-${initial.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "votes", filter: `poll_id=eq.${initial.id}` },
        () => {
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(refresh, 150);
        },
      )
      .subscribe((status: string) => setLive(status === "SUBSCRIBED"));
    const interval = setInterval(refresh, 8000);
    return () => {
      clearInterval(interval);
      if (timer.current) clearTimeout(timer.current);
      supabase.removeChannel(channel);
    };
  }, [initial.id, refresh]);

  async function submit() {
    if (choice == null) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/polls/${poll.code}/votes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: choice }),
      });
      const json = await res.json();
      if (res.ok) {
        setPoll(json.data);
        setVoted(true);
      } else if (json.error?.code === "already_voted") {
        setVoted(true);
        setError("You've already voted on this poll.");
        refresh();
      } else {
        setError(json.error?.message ?? "Could not record your vote.");
        refresh();
      }
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const big = mode === "present";
  const showForm = mode === "vote" && poll.isOpen && !voted;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${poll.isOpen ? "bg-brand/15 text-brand" : "bg-danger/15 text-danger"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${poll.isOpen ? "bg-brand" : "bg-danger"} ${poll.isOpen && live ? "animate-pulse" : ""}`} />
          {poll.isOpen ? (live ? "Live" : "Open") : "Voting closed"}
        </span>
        <span className="text-muted tabular-nums">{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"}</span>
      </div>

      {showForm ? (
        <fieldset disabled={busy} className="space-y-3">
          <legend className="sr-only">Choose an option</legend>
          {poll.options.map((o) => (
            <label
              key={o.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-base font-medium transition ${
                choice === o.id ? "border-brand bg-brand/10" : "border-border bg-surface hover:bg-surface-2"
              }`}
            >
              <input type="radio" name="option" value={o.id} checked={choice === o.id} onChange={() => setChoice(o.id)} className="h-4 w-4 accent-[var(--brand)]" />
              {o.label}
            </label>
          ))}
          <button type="button" onClick={submit} disabled={choice == null || busy} className="btn-primary mt-2 w-full !py-3.5 text-base">
            {busy ? "Sending…" : "Submit my vote"}
          </button>
        </fieldset>
      ) : (
        <>
          {mode === "vote" && voted && (
            <p role="status" className="mb-5 rounded-xl bg-brand/10 px-4 py-3 text-sm font-medium text-brand">
              Thanks, your vote is in. Watch the bars move live.
            </p>
          )}
          {mode === "vote" && !poll.isOpen && !voted && (
            <p role="status" className="mb-5 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
              This poll is closed. Here are the final results.
            </p>
          )}
          <Results options={poll.options} total={poll.totalVotes} big={big} />
        </>
      )}

      {error && <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
