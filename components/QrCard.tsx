"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export function QrCard({ code, size = 240 }: { code: string; size?: number }) {
  const [url, setUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => setUrl(`${window.location.origin}/p/${code}`), [code]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div className="card flex flex-col items-center p-6 text-center">
      <div className="rounded-2xl bg-white p-4 shadow-sm" style={{ width: size + 32, height: size + 32 }}>
        {url && <QRCodeSVG value={url} size={size} level="M" bgColor="#ffffff" fgColor="#111111" />}
      </div>
      <p className="mt-4 text-sm font-medium text-muted">Scan to vote</p>
      <p className="mt-1 font-mono text-2xl font-bold tracking-[0.25em]">{code.toUpperCase()}</p>
      {url && <p className="mt-2 break-all text-xs text-muted">{url}</p>}
      {/localhost|127\.0\.0\.1/.test(url) && (
        <p role="note" className="mt-3 rounded-lg bg-accent/15 px-3 py-2 text-left text-xs text-text">
          This link uses <strong>localhost</strong>, so phones can&apos;t open it. Open this page using your
          network address (for example http://192.168.x.x:3000) or deploy the app, then scan again.
        </p>
      )}
      <button type="button" onClick={copy} className="btn-ghost mt-4 w-full">
        {copied ? "Link copied" : "Copy vote link"}
      </button>
    </div>
  );
}
