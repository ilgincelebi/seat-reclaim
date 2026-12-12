import { NextResponse } from "next/server";
import { getSeats } from "@/lib/getSeats";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

// Nudges every idle seat that hasn't been nudged yet. Already-nudged seats are skipped.
// Server-side rule check: only seats with countsAsIdle (untagged, idle, not reclaimed) are touched.
export async function POST() {
  try {
    const { seats } = await getSeats();
    const targets = seats.filter((s) => s.countsAsIdle && !s.isNudged);

    if (targets.length === 0) {
      return NextResponse.json({ ok: true, nudged: 0 });
    }

    const supabase = createSupabaseServerClient();
    const { error } = await supabase
      .from("actions")
      .insert(targets.map((s) => ({ seat_id: s.id, action: "nudge", note: "" })));
    if (error) throw new Error("insert failed");

    return NextResponse.json({ ok: true, nudged: targets.length });
  } catch {
    return NextResponse.json(
      { error: "We couldn't nudge those seats — nothing was changed. Please try again." },
      { status: 500 },
    );
  }
}
