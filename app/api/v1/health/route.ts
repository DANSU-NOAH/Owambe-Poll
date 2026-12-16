import { API_VERSION, ApiError, ok, preflight, route } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

export const OPTIONS = preflight;

export const GET = route(async () => {
  const supabase = await createClient();
  const started = Date.now();
  const { error } = await supabase.from("polls").select("id", { head: true, count: "exact" }).limit(1);
  if (error) throw new ApiError(503, "database_unavailable", "The database could not be reached.");
  return ok({
    status: "ok",
    version: API_VERSION,
    time: new Date().toISOString(),
    database: { status: "ok", latencyMs: Date.now() - started },
  });
});
