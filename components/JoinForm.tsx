"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function JoinForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const clean = code.trim().toLowerCase();
  const valid = /^[a-f0-9]{6}$/.test(clean);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) router.push(`/p/${clean}`);
      }}
      className="flex w-full max-w-md gap-2"
    >
      <label htmlFor="code" className="sr-only">Poll code</label>
      <input
        id="code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        maxLength={6}
        placeholder="Enter poll code"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="input font-mono text-base uppercase tracking-widest"
      />
      <button className="btn-primary" disabled={!valid}>Join</button>
    </form>
  );
}
