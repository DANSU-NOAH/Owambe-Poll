"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

/** Invite options shown to guests: scan the QR code, or click to join. */
export function JoinOptions({ code, isOpen }: { code: string; isOpen: boolean }) {
  const [voteUrl, setVoteUrl] = useState("");

  useEffect(() => setVoteUrl(`${window.location.origin}/p/${code}`), [code]);

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="card flex flex-col items-center p-5 text-center">
        <span className="mb-3 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand">Option 1</span>
        <h2 className="font-bold">Scan the QR code</h2>
        <p className="mb-3 mt-1 text-xs text-muted">Point a phone camera at it to open the poll.</p>
        <div className="rounded-xl bg-white p-3 shadow-sm">
          {voteUrl ? (
            <QRCodeSVG value={voteUrl} size={168} level="M" bgColor="#ffffff" fgColor="#111111" />
          ) : (
            <div style={{ width: 168, height: 168 }} />
          )}
        </div>
        <p className="mt-3 font-mono text-lg font-bold tracking-[0.25em]">{code.toUpperCase()}</p>
      </div>

      <div className="card flex flex-col p-5">
        <span className="mb-3 w-fit rounded-full bg-accent/20 px-2.5 py-1 text-xs font-bold text-accent">Option 2</span>
        <h2 className="font-bold">Click to join</h2>
        <p className="mb-3 mt-1 text-xs text-muted">
          {isOpen ? "Open the poll on this device and cast your vote." : "Voting is closed, but you can still see the final results."}
        </p>
        {voteUrl && <p className="break-all rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs">{voteUrl}</p>}
        <Link href={`/p/${code}`} className="btn-primary mt-auto !py-3.5 text-base">
          {isOpen ? "Join the poll" : "View results"}
        </Link>
      </div>
    </div>
  );
}
