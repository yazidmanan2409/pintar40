import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Whether the caller's own session still stands: 401 without one, else 204. No body, never cached. The proxy already
 * answers 401 for a signed-out or ended session before this runs; the route answers it too (SESSION-ENDED-UNIT-SPEC §1).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "cache-control": "no-store" };
  const { data } = await (await supabaseServer()).auth.getUser();
  return data.user ? new NextResponse(null, { status: 204, headers }) : NextResponse.json({ error: "unauthenticated" }, { status: 401, headers });
}
