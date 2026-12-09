import { createServerClient } from './supabaseServer';
import type { ActionType } from './seats';

export async function getLatestActions(): Promise<Map<string, ActionType>> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('actions')
    .select('seat_id, action, taken_at')
    .order('taken_at', { ascending: true });

  if (error) throw new Error(error.message);

  const latest = new Map<string, ActionType>();
  for (const row of data ?? []) {
    latest.set(row.seat_id as string, row.action as ActionType);
  }
  return latest;
}
