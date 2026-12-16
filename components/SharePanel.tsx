"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

/** Shown after a host copies a poll link: two ways for guests to join. */
export function SharePanel({ code, copied }: { code: string; copied: boolean }) {
  const [url, setUrl] = useState(""); // invite link people click
  const [voteUrl, setVoteUrl] = useState(""); // QR target: straight to the poll
  const [copiedAgain, setCopiedAgain] = useState(false);

  useEffect(() => {
    setUrl(`${window.location.origin}/join/${code}`);
    setVoteUrl(`${window.location.origin}/p/${code}`);
  }, [code]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedAgain(true);
      setTimeout(() => setCopiedAgain(false), 1500);
    } catch {}
  }

  const isLocal = /localhost|127\.0\.0\.1/.test(url);

  return (
    <div className="mt-5 rounded-2xl border border-border bg-surface-2 p-4 sm:p-5" role="region" aria-label="Share this poll">
      <p className="text-sm font-semibold">
        {copied ? "Link copied. " : ""}Guests can join in either of two ways:
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {/* Option 1: scan */}
        <div className="card flex flex-col items-center p-5 text-center">
          <span className="mb-3 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand">Option 1</span>
          <h4 className="font-bold">Scan the QR code</h4>
          <p className="mb-3 mt-1 text-xs text-muted">Point a phone camera at it to open the poll.</p>
          <div className="rounded-xl bg-white p-3 shadow-sm">
            {voteUrl && <QRCodeSVG value={voteUrl} size={168} level="M" bgColor="#ffffff" fgColor="#111111" />}
          </div>
          <p className="mt-3 font-mono text-lg font-bold tracking-[0.25em]">{code.toUpperCase()}</p>
        </div>

        {/* Option 2: click link */}
        <div className="card flex flex-col p-5">
          <span className="mb-3 w-fit rounded-full bg-accent/20 px-2.5 py-1 text-xs font-bold text-accent">Option 2</span>
          <h4 className="font-bold">Click the link</h4>
          <p className="mb-3 mt-1 text-xs text-muted">Send it on WhatsApp or anywhere. It opens a page with the QR code and a Join button.</p>
          <p className="break-all rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs">{url}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1">Open invite page</a>
            <button type="button" onClick={copy} className="btn-ghost flex-1">
              {copiedAgain ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>
      </div>

      {isLocal && (
        <p role="note" className="mt-4 rounded-lg bg-accent/15 px-3 py-2 text-xs">
          This link uses <strong>localhost</strong>, so other phones can&apos;t open it. Open this page through your
          network address (for example http://192.168.x.x:3000) or deploy the app, then share again.
        </p>
      )}
    </div>
  );
}
