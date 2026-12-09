import type { SeatClassification, Vendor } from './seats';
import type { SeatWithClassification } from './getSeats';

export type DisplayCategory = 'new_joiner' | 'on_leave' | 'unused' | 'barely_used' | 'active';

export const CATEGORY_ORDER: DisplayCategory[] = ['active', 'barely_used', 'unused', 'new_joiner', 'on_leave'];

const ACTIONABLE_CATEGORIES: DisplayCategory[] = ['unused', 'barely_used'];
const NO_ACTION_CATEGORIES: DisplayCategory[] = ['new_joiner', 'on_leave'];

// New joiners and on-leave seats are shown as their own category, not folded into
// unused/barely_used/active - no action is taken against them in the first version.
export function getDisplayCategory(classification: SeatClassification): DisplayCategory {
  if (classification.isNewJoiner) return 'new_joiner';
  if (classification.isOnLeave) return 'on_leave';
  return classification.bucket;
}

export interface MoneyAtRisk {
  totalCost: number;
  count: number;
}

export function getMoneyAtRisk(rows: SeatWithClassification[]): MoneyAtRisk {
  const idle = rows.filter((r) => ACTIONABLE_CATEGORIES.includes(getDisplayCategory(r.classification)));
  return {
    totalCost: idle.reduce((sum, r) => sum + r.seat.cost_per_month, 0),
    count: idle.length,
  };
}

export interface VendorBreakdown {
  vendor: Vendor;
  new_joiner: number;
  on_leave: number;
  unused: number;
  barely_used: number;
  active: number;
  total: number;
}

export function getVendorBreakdown(rows: SeatWithClassification[]): VendorBreakdown[] {
  const byVendor = new Map<Vendor, VendorBreakdown>();
  for (const { seat, classification } of rows) {
    const entry =
      byVendor.get(seat.vendor) ??
      ({ vendor: seat.vendor, new_joiner: 0, on_leave: 0, unused: 0, barely_used: 0, active: 0, total: 0 } as VendorBreakdown);

    entry[getDisplayCategory(classification)]++;
    entry.total++;
    byVendor.set(seat.vendor, entry);
  }
  return [...byVendor.values()].sort((a, b) => a.vendor.localeCompare(b.vendor));
}

export interface SortedSeats {
  idle: SeatWithClassification[];
  active: SeatWithClassification[];
  noActionYet: SeatWithClassification[];
}

export function sortForDisplay(rows: SeatWithClassification[]): SortedSeats {
  const idle = rows
    .filter((r) => ACTIONABLE_CATEGORIES.includes(getDisplayCategory(r.classification)))
    .sort((a, b) => b.seat.cost_per_month - a.seat.cost_per_month);
  const active = rows.filter((r) => getDisplayCategory(r.classification) === 'active');
  const noActionYet = rows.filter((r) => NO_ACTION_CATEGORIES.includes(getDisplayCategory(r.classification)));
  return { idle, active, noActionYet };
}
