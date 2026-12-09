import { computeStats, deriveSeat, type ActionRow, type DerivedSeat, type SeatRow, type Stats } from "./seats";
import { createSupabaseServerClient } from "./supabaseServer";

export interface SeatsData {
  seats: DerivedSeat[];
  stats: Stats;
}

export async function getSeats(): Promise<SeatsData> {
  const supabase = createSupabaseServerClient();

  const { data: seatRows, error: seatError } = await supabase
    .from("seats")
    .select("id, person_name, team, vendor, plan, assigned_on, activities_21d, cost_gbp, tag")
    .order("cost_gbp", { ascending: false });
  if (seatError) throw new Error("Failed to load seats");

  const { data: actionRows, error: actionError } = await supabase
    .from("actions")
    .select("seat_id, action, note, taken_at")
    .order("taken_at", { ascending: false });
  if (actionError) throw new Error("Failed to load actions");

  const latestBySeat = new Map<string, ActionRow>();
  for (const row of (actionRows ?? []) as ActionRow[]) {
    if (!latestBySeat.has(row.seat_id)) latestBySeat.set(row.seat_id, row);
  }

  const seats = ((seatRows ?? []) as SeatRow[]).map((seat) =>
    deriveSeat(seat, latestBySeat.get(seat.id) ?? null),
  );

  return { seats, stats: computeStats(seats) };
}
