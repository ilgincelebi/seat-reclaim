'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient } from './supabaseServer';
import { classifySeat, type ActionType, type Seat } from './seats';
import { getDisplayCategory } from './aggregate';

const VALID_ACTIONS: ActionType[] = ['reclaim', 'nudge', 'keep'];

export async function takeAction(formData: FormData): Promise<void> {
  const seatId = formData.get('seatId');
  const action = formData.get('action');

  if (typeof seatId !== 'string' || typeof action !== 'string' || !VALID_ACTIONS.includes(action as ActionType)) {
    throw new Error('Invalid action request.');
  }

  const supabase = createServerClient();
  const { data: seatRow, error: seatError } = await supabase.from('seats').select('*').eq('id', seatId).single();
  if (seatError || !seatRow) throw new Error('Seat not found.');

  const seat = seatRow as Seat;
  const category = getDisplayCategory(classifySeat(seat));
  if (category !== 'unused' && category !== 'barely_used') {
    throw new Error('No action can be taken on this seat.');
  }

  const { error: insertError } = await supabase.from('actions').insert({ seat_id: seatId, action });
  if (insertError) throw new Error(insertError.message);

  revalidatePath('/');
}
