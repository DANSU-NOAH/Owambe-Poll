import Link from "next/link";
import { JoinForm } from "@/components/JoinForm";

const steps = [
  { n: "1", title: "Host makes a poll", body: "Log in, type a question and a few options. You get a share code and a QR code." },
  { n: "2", title: "Guests scan & vote", body: "No sign-up. Scan the QR code on the big screen and tap an option on your phone." },
  { n: "3", title: "Bars move live", body: "Every vote appears on the screen instantly, with no refreshing." },
];

export default function Home() {
  return (
    <div className="space-y-14">
      <section className="pt-6 text-center">
        <p className="mx-auto mb-4 inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
          Live party polls
        </p>
        <h1 className="mx-auto max-w-2xl text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
          Settle every owambe debate, <span className="text-brand">live.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-lg text-muted">
          Jollof wars, best DJ, who dances first. Make a poll, show the QR code, and watch the votes roll in.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <JoinForm />
          <p className="text-sm text-muted">
            Hosting?{" "}
            <Link href="/dashboard" className="font-semibold text-brand underline-offset-4 hover:underline">
              Make a poll
            </Link>
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="card p-6">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-bold text-brand-fg">{s.n}</span>
            <h2 className="mt-4 text-lg font-bold">{s.title}</h2>
            <p className="mt-1.5 text-sm text-muted">{s.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
