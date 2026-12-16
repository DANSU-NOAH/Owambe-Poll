import { NextResponse } from "next/server";
import { openapi } from "@/lib/openapi";

export function GET() {
  return NextResponse.json(openapi, {
    headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" },
  });
}
