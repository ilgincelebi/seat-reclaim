export type Vendor = 'Claude' | 'OpenAI' | 'Copilot';
export type ActionType = 'reclaim' | 'nudge' | 'keep';
export type UsageBucket = 'unused' | 'barely_used' | 'active';

export interface Seat {
  id: string;
  person: string;
  team: string;
  vendor: Vendor;
  plan: string;
  assigned_on: string;
  last_active: string | null;
  active_days_last_21: number;
  on_leave: boolean;
  cost_per_month: number;
}

export interface SeatClassification {
  bucket: UsageBucket;
  isNewJoiner: boolean;
  isOnLeave: boolean;
}

const NEW_JOINER_WINDOW_DAYS = 21;

export function bucketFromActiveDays(activeDays: number): UsageBucket {
  if (activeDays <= 0) return 'unused';
  if (activeDays <= 3) return 'barely_used';
  return 'active';
}

export function isNewJoiner(assignedOn: string, now: Date = new Date()): boolean {
  const assigned = new Date(assignedOn);
  const diffDays = (now.getTime() - assigned.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= NEW_JOINER_WINDOW_DAYS;
}

export function classifySeat(seat: Seat, now: Date = new Date()): SeatClassification {
  return {
    bucket: bucketFromActiveDays(seat.active_days_last_21),
    isNewJoiner: isNewJoiner(seat.assigned_on, now),
    isOnLeave: seat.on_leave,
  };
}
