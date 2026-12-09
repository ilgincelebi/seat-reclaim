import { NextResponse } from "next/server";
import { getSeats } from "@/lib/getSeats";
import type { ActionType } from "@/lib/seats";
import { createSupabaseServerClient } from "@/lib/supabaseServer";


const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "We couldn't save that — nothing was changed. Please try again." }, { status: 400 });
  }

  const { seatId, action, note } = (body ?? {}) as { seatId?: unknown; action?: unknown; note?: unknown };
  if (typeof seatId !== "string" || !UUID_RE.test(seatId)) {
    return NextResponse.json({ error: "We couldn't save that — nothing was changed. Please try again." }, { status: 400 });
  }
  if (action !== "nudge" && action !== "reclaim") {
    return NextResponse.json({ error: "We couldn't save that — nothing was changed. Please try again." }, { status: 400 });
  }
  const cleanNote = typeof note === "string" ? note.trim().slice(0, 500) : "";

  try {
    const { seats } = await getSeats();
    const seat = seats.find((s) => s.id === seatId);
    if (!seat || seat.tag !== null || seat.isReclaimed) {
      return NextResponse.json({ error: "We couldn't save that — nothing was changed. Please try again." }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from("actions").insert({
      seat_id: seatId,
      action: action as ActionType,
      note: cleanNote,
    });
    if (error) throw new Error("insert failed");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "We couldn't save that — nothing was changed. Please try again." }, { status: 500 });
  }
}
