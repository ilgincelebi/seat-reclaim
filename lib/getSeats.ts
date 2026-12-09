import { createServerClient } from './supabaseServer';
import { classifySeat, type ActionType, type Seat, type SeatClassification } from './seats';
import { getLatestActions } from './getLatestActions';

export interface SeatWithClassification {
  seat: Seat;
  classification: SeatClassification;
  latestAction?: ActionType;
}

export async function getSeatsWithClassification(): Promise<SeatWithClassification[]> {
  const supabase = createServerClient();
  const [{ data, error }, latestActions] = await Promise.all([
    supabase.from('seats').select('*').order('active_days_last_21', { ascending: true }),
    getLatestActions(),
  ]);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const seat = row as Seat;
    return {
      seat,
      classification: classifySeat(seat),
      latestAction: latestActions.get(seat.id),
    };
  });
}
