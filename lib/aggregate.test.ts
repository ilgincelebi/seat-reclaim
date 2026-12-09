import { describe, it, expect } from 'vitest';
import { getActionSummary, getDisplayCategory, getMoneyAtRisk, getVendorBreakdown, isResolved, sortForDisplay } from './aggregate';
import type { ActionType, Seat, SeatClassification } from './seats';
import type { SeatWithClassification } from './getSeats';

function seat(
  overrides: Partial<Seat> & { isNewJoiner?: boolean; isOnLeave?: boolean; latestAction?: ActionType },
): SeatWithClassification {
  const { isNewJoiner = false, isOnLeave, latestAction, ...seatOverrides } = overrides;
  const base: Seat = {
    id: 'id',
    person: 'Person',
    team: 'Team',
    vendor: 'Claude',
    plan: 'Pro',
    assigned_on: '2025-01-01',
    last_active: '2026-12-01',
    active_days_last_21: 0,
    on_leave: false,
    cost_per_month: 20,
    ...seatOverrides,
  };
  const bucket: SeatClassification['bucket'] =
    base.active_days_last_21 === 0 ? 'unused' : base.active_days_last_21 <= 3 ? 'barely_used' : 'active';
  const classification: SeatClassification = {
    bucket,
    isNewJoiner,
    isOnLeave: isOnLeave ?? base.on_leave,
  };
  return { seat: base, classification, latestAction };
}

describe('getDisplayCategory', () => {
  it('reports the bucket when there is no caveat', () => {
    expect(getDisplayCategory({ bucket: 'unused', isNewJoiner: false, isOnLeave: false })).toBe('unused');
  });

  it('reports new_joiner instead of the bucket, even if the seat is unused', () => {
    expect(getDisplayCategory({ bucket: 'unused', isNewJoiner: true, isOnLeave: false })).toBe('new_joiner');
  });

  it('reports on_leave instead of the bucket when not a new joiner', () => {
    expect(getDisplayCategory({ bucket: 'active', isNewJoiner: false, isOnLeave: true })).toBe('on_leave');
  });

  it('prefers new_joiner over on_leave when both are true', () => {
    expect(getDisplayCategory({ bucket: 'unused', isNewJoiner: true, isOnLeave: true })).toBe('new_joiner');
  });
});

describe('isResolved', () => {
  it('is resolved once reclaimed or kept, but not after a nudge or no action', () => {
    expect(isResolved(seat({ latestAction: 'reclaim' }))).toBe(true);
    expect(isResolved(seat({ latestAction: 'keep' }))).toBe(true);
    expect(isResolved(seat({ latestAction: 'nudge' }))).toBe(false);
    expect(isResolved(seat({}))).toBe(false);
  });
});

describe('getMoneyAtRisk', () => {
  it('sums cost across unused + barely_used only, excluding new joiners and on-leave seats', () => {
    const rows = [
      seat({ active_days_last_21: 0, cost_per_month: 30 }),
      seat({ active_days_last_21: 2, cost_per_month: 20 }),
      seat({ active_days_last_21: 10, cost_per_month: 50 }),
      seat({ active_days_last_21: 0, cost_per_month: 999, isNewJoiner: true }),
      seat({ active_days_last_21: 0, cost_per_month: 999, isOnLeave: true }),
    ];
    expect(getMoneyAtRisk(rows)).toEqual({ totalCost: 50, count: 2 });
  });

  it('excludes resolved seats (reclaimed/kept) but still counts a nudged seat', () => {
    const rows = [
      seat({ active_days_last_21: 0, cost_per_month: 30, latestAction: 'reclaim' }),
      seat({ active_days_last_21: 0, cost_per_month: 40, latestAction: 'keep' }),
      seat({ active_days_last_21: 0, cost_per_month: 50, latestAction: 'nudge' }),
    ];
    expect(getMoneyAtRisk(rows)).toEqual({ totalCost: 50, count: 1 });
  });
});

describe('getActionSummary', () => {
  it('reports money reclaimed, seats reclaimed, and nudges sent from latest actions', () => {
    const rows = [
      seat({ cost_per_month: 20, latestAction: 'reclaim' }),
      seat({ cost_per_month: 30, latestAction: 'reclaim' }),
      seat({ cost_per_month: 40, latestAction: 'nudge' }),
      seat({ cost_per_month: 50, latestAction: 'keep' }),
      seat({ cost_per_month: 60 }),
    ];
    expect(getActionSummary(rows)).toEqual({ moneyReclaimedPerMonth: 50, seatsReclaimed: 2, nudgesSent: 1 });
  });
});

describe('getVendorBreakdown', () => {
  it('splits each vendor into 5 mutually exclusive categories that sum to the total', () => {
    const rows = [
      seat({ vendor: 'Claude', active_days_last_21: 0 }),
      seat({ vendor: 'Claude', active_days_last_21: 10 }),
      seat({ vendor: 'Claude', active_days_last_21: 0, isNewJoiner: true }),
      seat({ vendor: 'OpenAI', active_days_last_21: 2, isOnLeave: true }),
    ];
    const result = getVendorBreakdown(rows);
    expect(result).toEqual([
      { vendor: 'Claude', new_joiner: 1, on_leave: 0, unused: 1, barely_used: 0, active: 1, total: 3 },
      { vendor: 'OpenAI', new_joiner: 0, on_leave: 1, unused: 0, barely_used: 0, active: 0, total: 1 },
    ]);
  });
});

describe('sortForDisplay', () => {
  it('sorts idle seats by cost descending, and separates active vs no-action-yet seats', () => {
    const rows = [
      seat({ person: 'Cheap unused', active_days_last_21: 0, cost_per_month: 10 }),
      seat({ person: 'Pricey unused', active_days_last_21: 0, cost_per_month: 40 }),
      seat({ person: 'Heavy user', active_days_last_21: 15, cost_per_month: 100 }),
      seat({ person: 'New joiner', active_days_last_21: 0, cost_per_month: 500, isNewJoiner: true }),
      seat({ person: 'On leave', active_days_last_21: 0, cost_per_month: 500, isOnLeave: true }),
    ];
    const { idle, active, noActionYet } = sortForDisplay(rows);
    expect(idle.map((r) => r.seat.person)).toEqual(['Pricey unused', 'Cheap unused']);
    expect(active.map((r) => r.seat.person)).toEqual(['Heavy user']);
    expect(noActionYet.map((r) => r.seat.person).sort()).toEqual(['New joiner', 'On leave']);
  });

  it('moves reclaimed/kept seats into resolved, but keeps a nudged seat in idle', () => {
    const rows = [
      seat({ person: 'Reclaimed', active_days_last_21: 0, latestAction: 'reclaim' }),
      seat({ person: 'Kept', active_days_last_21: 0, latestAction: 'keep' }),
      seat({ person: 'Nudged', active_days_last_21: 0, latestAction: 'nudge' }),
      seat({ person: 'Untouched', active_days_last_21: 0 }),
    ];
    const { idle, resolved } = sortForDisplay(rows);
    expect(idle.map((r) => r.seat.person).sort()).toEqual(['Nudged', 'Untouched']);
    expect(resolved.map((r) => r.seat.person).sort()).toEqual(['Kept', 'Reclaimed']);
  });
});
