import {
  computeStats,
  deriveSeat,
  addDays,
  toDay,
  type ActionRow,
  type DerivedSeat,
  type SeatRow,
  type Stats,
} from "./seats";
import { createSupabaseServerClient } from "./supabaseServer";

export interface SeatsData {
  seats: DerivedSeat[];
  stats: Stats;
}

// Activity is fetched back 90 days so "active since nudge" can see older nudges;
// the 14-day bucket is applied inside deriveSeat.
const ACTIVITY_LOOKBACK_DAYS = 90;

export async function getSeats(now: Date = new Date()): Promise<SeatsData> {
  const supabase = createSupabaseServerClient();
  const since = addDays(toDay(now), -ACTIVITY_LOOKBACK_DAYS);

  const [seatRes, activityRes, actionRes] = await Promise.all([
    supabase
      .from("seats")
      .select("id, holder_name, holder_email, vendor, assigned_on, on_leave, price_gbp_month")
      .order("vendor")
      .order("holder_name"),
    supabase.from("seat_activity").select("seat_id, day").gte("day", since),
    supabase.from("actions").select("seat_id, action, note, taken_at").order("taken_at", { ascending: false }),
  ]);
  if (seatRes.error || activityRes.error || actionRes.error) {
    throw new Error("Failed to load seats");
  }

  const activityBySeat = new Map<string, string[]>();
  for (const row of (activityRes.data ?? []) as { seat_id: string; day: string }[]) {
    const days = activityBySeat.get(row.seat_id) ?? [];
    days.push(row.day);
    activityBySeat.set(row.seat_id, days);
  }

  const actionsBySeat = new Map<string, ActionRow[]>();
  for (const row of (actionRes.data ?? []) as ActionRow[]) {
    const list = actionsBySeat.get(row.seat_id) ?? [];
    list.push(row);
    actionsBySeat.set(row.seat_id, list);
  }

  const seats = ((seatRes.data ?? []) as SeatRow[]).map((seat) =>
    deriveSeat(seat, activityBySeat.get(seat.id) ?? [], actionsBySeat.get(seat.id) ?? [], now),
  );

  return { seats, stats: computeStats(seats) };
}
