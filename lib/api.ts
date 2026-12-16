import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";

export const API_VERSION = "v1";

/** A known, safe-to-show error. Everything else becomes a generic 500. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Expose-Headers": "X-Request-Id",
  "Access-Control-Max-Age": "86400",
};

function decorate(res: NextResponse, requestId: string) {
  res.headers.set("X-Request-Id", requestId);
  res.headers.set("X-API-Version", API_VERSION);
  res.headers.set("Cache-Control", "no-store");
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  return res;
}

/** Success envelope: { data, meta? } */
export function ok<T>(data: T, init?: { status?: number; meta?: Record<string, unknown> }) {
  return NextResponse.json(
    init?.meta ? { data, meta: init.meta } : { data },
    { status: init?.status ?? 200 },
  );
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function preflight() {
  return decorate(new NextResponse(null, { status: 204 }), crypto.randomUUID());
}

/**
 * Wraps a route handler: adds a request id and standard headers, and turns thrown
 * errors into the standard error envelope:
 *   { error: { code, message, details? }, requestId }
 */
export function route<C = unknown>(
  fn: (req: NextRequest, ctx: C, requestId: string) => Promise<NextResponse>,
) {
  return async (req: NextRequest, ctx: C) => {
    const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID();
    try {
      return decorate(await fn(req, ctx, requestId), requestId);
    } catch (err) {
      if (err instanceof ZodError) {
        return decorate(
          NextResponse.json(
            {
              error: {
                code: "validation_error",
                message: "The request body or parameters are invalid.",
                details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
              },
              requestId,
            },
            { status: 422 },
          ),
          requestId,
        );
      }
      if (err instanceof ApiError) {
        return decorate(
          NextResponse.json(
            { error: { code: err.code, message: err.message, details: err.details }, requestId },
            { status: err.status },
          ),
          requestId,
        );
      }
      console.error(`[api ${requestId}]`, err);
      return decorate(
        NextResponse.json(
          { error: { code: "internal_error", message: "Something went wrong on our side." }, requestId },
          { status: 500 },
        ),
        requestId,
      );
    }
  };
}

export async function readJson(req: NextRequest): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "invalid_json", "The request body must be valid JSON.");
  }
}

/** Translate Postgres / PostgREST errors into API errors. */
export function dbError(error: { code?: string; message?: string }): ApiError {
  switch (error.code) {
    case "23505":
      return new ApiError(409, "already_voted", "You have already voted on this poll.");
    case "42501":
      return new ApiError(409, "poll_closed", "Voting is closed for this poll.");
    case "23514":
      return new ApiError(422, "validation_error", "A value is outside the allowed limits.");
    case "23503":
      return new ApiError(422, "invalid_option", "That option does not belong to this poll.");
    case "PGRST116":
      return new ApiError(404, "not_found", "Resource not found.");
    default:
      console.error("[db]", error);
      return new ApiError(500, "internal_error", "Something went wrong on our side.");
  }
}
