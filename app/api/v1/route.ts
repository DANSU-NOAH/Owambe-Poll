import { NextResponse } from "next/server";
import { API_VERSION, ok, preflight, route } from "@/lib/api";

export const OPTIONS = preflight;

/** API entry point: describes the service and links to every resource. */
export const GET = route(async (req) => {
  const origin = new URL(req.url).origin;
  const base = `${origin}/api/${API_VERSION}`;
  return ok({
    name: "Owambe Polls API",
    version: API_VERSION,
    documentation: `${origin}/docs`,
    openapi: `${base}/openapi.json`,
    resources: {
      health: `${base}/health`,
      polls: `${base}/polls`,
      poll: `${base}/polls/{code}`,
      results: `${base}/polls/{code}/results`,
      votes: `${base}/polls/{code}/votes`,
    },
  }) as NextResponse;
});
