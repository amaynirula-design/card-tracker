import { createClient } from "@supabase/supabase-js";
import { isScheduledCall } from "@/lib/keep-alive";

// Keeps the database awake. Supabase pauses a free project after about a week
// with no activity, and then every page waits on a database that isn't there.
// Vercel calls this once a day (see vercel.json), which counts as activity.
export async function GET(request: Request) {
  if (!isScheduledCall(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Not signed in as anyone, so there's no session to keep.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // One tiny read. It asks only how many cards it may see, and because it isn't
  // signed in, row-level security means the answer is always 0. No one's data
  // is read or returned; what matters is that the database answered.
  const { error } = await supabase.from("cards").select("id", { count: "exact", head: true });

  if (error) {
    console.error("Keep-alive: the database didn't answer.", error.message);
    return Response.json({ ok: false }, { status: 503 });
  }
  return Response.json({ ok: true });
}
