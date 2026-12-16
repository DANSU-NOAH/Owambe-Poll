"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Poll } from "@/lib/polls";
import { Results } from "@/components/Results";
import { SharePanel } from "@/components/SharePanel";

export function PollCard({ poll }: { poll: Poll }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function call(method: "PATCH" | "DELETE", body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/polls/${poll.code}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error?.message ?? "Something went wrong.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    if (showShare) {
      setShowShare(false);
      return;
    }
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/join/${poll.code}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    setShowShare(true);
  }

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-balance text-lg font-bold leading-snug">{poll.question}</h3>
          <p className="mt-1 text-xs text-muted">
            Code <span className="font-mono font-bold uppercase tracking-widest text-text">{poll.code}</span> · {poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${poll.isOpen ? "bg-brand/15 text-brand" : "bg-danger/15 text-danger"}`}>
          {poll.isOpen ? "Open" : "Closed"}
        </span>
      </div>

      <div className="my-5">
        <Results options={poll.options} total={poll.totalVotes} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href={`/p/${poll.code}/present`} target="_blank" className="btn-primary">Present</Link>
        <button type="button" onClick={share} className="btn-ghost" aria-expanded={showShare}>
          {showShare ? "Hide share options" : "Copy link & share"}
        </button>
        <button type="button" disabled={busy} onClick={() => call("PATCH", { isOpen: !poll.isOpen })} className="btn-ghost">
          {poll.isOpen ? "Close voting" : "Reopen"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => confirm("Delete this poll and all its votes?") && call("DELETE")}
          className="btn-danger ml-auto"
        >
          Delete
        </button>
      </div>
      {showShare && <SharePanel code={poll.code} copied={copied} />}
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </article>
  );
}
