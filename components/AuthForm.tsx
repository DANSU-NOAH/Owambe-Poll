"use client";

import { useActionState, useState } from "react";
import { authenticate, type AuthState } from "@/app/login/actions";

type Mode = "login" | "signup";

export function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");

  return (
    <div className="card mt-6 p-6">
      <div className="mb-5 grid grid-cols-2 rounded-xl bg-surface-2 p-1 text-sm font-semibold" role="tablist">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-lg py-2 transition ${mode === m ? "bg-surface shadow-sm" : "text-muted"}`}
          >
            {m === "login" ? "Log in" : "Sign up"}
          </button>
        ))}
      </div>
      {/* key={mode} gives each tab its own fresh form state, so old errors never carry over */}
      <AuthFields key={mode} mode={mode} />
    </div>
  );
}

function AuthFields({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="intent" value={mode} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="input"
        />
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>}
      {state.message && <p role="status" className="rounded-lg bg-brand/10 px-3 py-2 text-sm text-brand">{state.message}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "Please wait…" : mode === "login" ? "Log in" : "Create host account"}
      </button>
    </form>
  );
}
