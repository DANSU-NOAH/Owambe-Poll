import type { Metadata } from "next";
import { headers } from "next/headers";
import { openapi } from "@/lib/openapi";

export const metadata: Metadata = { title: "API reference" };

const methodColor: Record<string, string> = {
  get: "bg-brand/15 text-brand",
  post: "bg-accent/25 text-accent",
  patch: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  delete: "bg-danger/15 text-danger",
};

const errors: [string, string, string][] = [
  ["400", "invalid_json", "Body is not valid JSON"],
  ["401", "unauthorized", "Host login or Bearer token required"],
  ["403", "forbidden", "You are not the host of this poll"],
  ["404", "poll_not_found", "No poll has that code"],
  ["409", "already_voted", "This browser already voted on the poll"],
  ["409", "poll_closed", "Voting is closed"],
  ["422", "validation_error", "Body failed validation (see details)"],
  ["500", "internal_error", "Unexpected server error"],
];

export default async function Docs() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const base = `${proto}://${host}/api/v1`;

  const operations = Object.entries(openapi.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, op]) => ({ path, method, op: op as { summary: string; description?: string; security?: unknown } })),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-brand">REST API · v1</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Owambe Polls API</h1>
        <p className="mt-2 text-muted">JSON over HTTPS. Versioned under <code className="font-mono">/api/v1</code>. Machine-readable spec at{" "}
          <a className="font-semibold text-brand hover:underline" href="/api/v1/openapi.json">/api/v1/openapi.json</a> (OpenAPI 3.1).
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface-2 p-4 text-sm"><code>{`curl ${base}/health`}</code></pre>
      </header>

      <section className="card space-y-3 p-6">
        <h2 className="text-lg font-bold">Conventions</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li><strong className="text-text">Success:</strong> <code className="font-mono">{`{ "data": …, "meta": … }`}</code></li>
          <li><strong className="text-text">Errors:</strong> <code className="font-mono">{`{ "error": { "code", "message", "details" }, "requestId" }`}</code></li>
          <li><strong className="text-text">Tracing:</strong> every response carries <code className="font-mono">X-Request-Id</code> and <code className="font-mono">X-API-Version</code>.</li>
          <li><strong className="text-text">Auth:</strong> host endpoints need a session cookie or <code className="font-mono">Authorization: Bearer &lt;token&gt;</code>. Reading and voting are public.</li>
          <li><strong className="text-text">Voting:</strong> one vote per browser per poll, tracked by a <code className="font-mono">voter_id</code> cookie the server sets.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Endpoints</h2>
        {operations.map(({ path, method, op }) => (
          <div key={method + path} className="card p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-md px-2 py-1 font-mono text-xs font-bold uppercase ${methodColor[method]}`}>{method}</span>
              <code className="font-mono text-sm font-semibold">/api/v1{path}</code>
              {op.security ? <span className="ml-auto rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">host auth</span> : <span className="ml-auto rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">public</span>}
            </div>
            <p className="mt-2 text-sm font-medium">{op.summary}</p>
            {op.description && <p className="mt-1 text-sm text-muted">{op.description}</p>}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Example: vote</h2>
        <pre className="overflow-x-auto rounded-xl border border-border bg-surface-2 p-4 text-sm"><code>{`curl -X POST ${base}/polls/a1b2c3/votes \\
  -H "Content-Type: application/json" \\
  -d '{"optionId": 12}'`}</code></pre>
      </section>

      <section className="card overflow-hidden">
        <h2 className="border-b border-border p-4 text-lg font-bold">Error codes</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-xs uppercase text-muted">
            <tr><th className="p-3">HTTP</th><th className="p-3">code</th><th className="p-3">Meaning</th></tr>
          </thead>
          <tbody>
            {errors.map(([s, c, m]) => (
              <tr key={c} className="border-t border-border">
                <td className="p-3 font-mono">{s}</td><td className="p-3 font-mono">{c}</td><td className="p-3 text-muted">{m}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
