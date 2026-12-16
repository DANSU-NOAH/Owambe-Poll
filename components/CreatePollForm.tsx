"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Issue = { path: string; message: string };

export function CreatePollForm() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);

  const issueFor = (path: string) => issues.find((i) => i.path === path)?.message;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setIssues([]);
    try {
      const res = await fetch("/api/v1/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options: options.map((o) => o.trim()).filter(Boolean) }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error?.message ?? "Could not create the poll.");
        setIssues(json.error?.details ?? []);
        return;
      }
      setQuestion("");
      setOptions(["", ""]);
      router.refresh();
    } catch {
      setError("Network problem. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6">
      <div>
        <h2 className="text-lg font-bold">New poll</h2>
        <p className="text-sm text-muted">Ask one question, give 2 to 8 options.</p>
      </div>

      <div>
        <label htmlFor="question" className="label">Question</label>
        <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={120} required className="input" placeholder="Best party jollof?" />
        {issueFor("question") && <p className="mt-1 text-xs text-danger">{issueFor("question")}</p>}
      </div>

      <div className="space-y-2">
        <span className="label">Options</span>
        {options.map((o, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={o}
              onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
              maxLength={60}
              className="input"
              placeholder={`Option ${i + 1}`}
              aria-label={`Option ${i + 1}`}
            />
            {options.length > 2 && (
              <button type="button" className="btn-ghost !px-3" aria-label={`Remove option ${i + 1}`} onClick={() => setOptions(options.filter((_, j) => j !== i))}>
                ✕
              </button>
            )}
          </div>
        ))}
        {issueFor("options") && <p className="text-xs text-danger">{issueFor("options")}</p>}
        {options.length < 8 && (
          <button type="button" className="text-sm font-semibold text-brand hover:underline" onClick={() => setOptions([...options, ""])}>
            + Add option
          </button>
        )}
      </div>

      {error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating…" : "Create poll"}</button>
    </form>
  );
}
