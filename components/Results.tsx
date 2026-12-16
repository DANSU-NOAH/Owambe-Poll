import type { PollOption } from "@/lib/polls";

export function Results({ options, total, big = false }: { options: PollOption[]; total: number; big?: boolean }) {
  const top = Math.max(0, ...options.map((o) => o.votes));
  return (
    <ul className="space-y-4" aria-label="Live results">
      {options.map((o) => {
        const pct = total ? Math.round((o.votes / total) * 100) : 0;
        const lead = top > 0 && o.votes === top;
        return (
          <li key={o.id}>
            <div className={`mb-1.5 flex items-baseline justify-between gap-3 ${big ? "text-2xl" : "text-sm"}`}>
              <span className="font-semibold">{o.label}</span>
              <span className="tabular-nums text-muted">
                <strong className="text-text">{o.votes}</strong> · {pct}%
              </span>
            </div>
            <div
              className={`overflow-hidden rounded-full bg-surface-2 ${big ? "h-8" : "h-3"}`}
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${o.label}: ${o.votes} votes`}
            >
              <div
                className={`bar-fill h-full rounded-full ${lead ? "bg-bar-lead" : "bg-bar"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
