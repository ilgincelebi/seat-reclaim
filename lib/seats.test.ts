import { describe, it, expect } from 'vitest';
import { bucketFromActiveDays, isNewJoiner, classifySeat, type Seat } from './seats';

describe('bucketFromActiveDays', () => {
  it('buckets 0 active days as unused', () => {
    expect(bucketFromActiveDays(0)).toBe('unused');
  });

  it('buckets 1-3 active days as barely_used', () => {
    expect(bucketFromActiveDays(1)).toBe('barely_used');
    expect(bucketFromActiveDays(3)).toBe('barely_used');
  });

  it('buckets 4+ active days as active', () => {
    expect(bucketFromActiveDays(4)).toBe('active');
    expect(bucketFromActiveDays(21)).toBe('active');
  });
});

describe('isNewJoiner', () => {
  const now = new Date('2026-12-09');

  it('is true when assigned today', () => {
    expect(isNewJoiner('2026-12-09', now)).toBe(true);
  });

  it('is true at exactly the 21-day edge', () => {
    expect(isNewJoiner('2026-11-18', now)).toBe(true);
  });

  it('is false just past the 21-day edge', () => {
    expect(isNewJoiner('2026-11-17', now)).toBe(false);
  });

  it('is false for seats assigned long ago', () => {
    expect(isNewJoiner('2025-01-01', now)).toBe(false);
  });
});

describe('classifySeat', () => {
  const base: Seat = {
    id: '1',
    person: 'Test Person',
    team: 'Engineering',
    vendor: 'Claude',
    plan: 'Pro',
    assigned_on: '2025-01-01',
    last_active: '2026-12-01',
    active_days_last_21: 0,
    on_leave: false,
    cost_per_month: 20,
  };
  const now = new Date('2026-12-09');

  it('flags on_leave as a caveat without changing the bucket', () => {
    const result = classifySeat({ ...base, on_leave: true, active_days_last_21: 0 }, now);
    expect(result.bucket).toBe('unused');
    expect(result.isOnLeave).toBe(true);
  });

  it('flags a new joiner as a caveat without changing the bucket', () => {
    const result = classifySeat({ ...base, assigned_on: '2026-12-05', active_days_last_21: 0 }, now);
    expect(result.bucket).toBe('unused');
    expect(result.isNewJoiner).toBe(true);
  });

  it('is active with no caveats for a normal heavy user', () => {
    const result = classifySeat({ ...base, active_days_last_21: 15 }, now);
    expect(result).toEqual({ bucket: 'active', isNewJoiner: false, isOnLeave: false });
  });
});
