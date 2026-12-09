import { createServerClient } from './supabaseServer';
import { classifySeat, type Seat, type SeatClassification } from './seats';

export interface SeatWithClassification {
  seat: Seat;
  classification: SeatClassification;
}

export async function getSeatsWithClassification(): Promise<SeatWithClassification[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('seats')
    .select('*')
    .order('active_days_last_21', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((seat) => ({
    seat: seat as Seat,
    classification: classifySeat(seat as Seat),
  }));
}
