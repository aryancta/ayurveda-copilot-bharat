import { NextResponse } from "next/server";
import { precomputedSnapshot } from "@/lib/eval-runner";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(precomputedSnapshot());
}
