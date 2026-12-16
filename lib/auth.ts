import type { NextRequest } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createCookieClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/env";
import { ApiError } from "@/lib/api";

/**
 * Returns a Supabase client acting as the caller.
 * - `Authorization: Bearer <supabase access token>` for API clients
 * - otherwise the browser session cookie
 * Row-level security still decides what the caller may do.
 */
export async function clientFor(req: NextRequest) {
  const header = req.headers.get("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) {
    const token = header.slice(7).trim();
    const { url, key } = supabaseEnv();
    const supabase = createSupabaseClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data } = await supabase.auth.getUser(token);
    return { supabase, user: data.user };
  }
  const supabase = await createCookieClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

export async function requireUser(req: NextRequest) {
  const ctx = await clientFor(req);
  if (!ctx.user) {
    throw new ApiError(401, "unauthorized", "Log in as a host, or send a Bearer access token.");
  }
  return { supabase: ctx.supabase, user: ctx.user };
}
