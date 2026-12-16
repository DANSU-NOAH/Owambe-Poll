import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";

export async function Header() {
  let email: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    email = data.user?.email ?? null;
  } catch {
    email = null;
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-brand-fg" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 20V10M12 20V4M19 20v-7" /></svg>
          </span>
          Owambe Polls
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/docs" className="hidden rounded-lg px-3 py-2 text-muted hover:text-text sm:block">API</Link>
          {email ? (
            <>
              <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
              <form action={logout}>
                <button className="btn-ghost" type="submit">Log out</button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn-ghost">Host login</Link>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
