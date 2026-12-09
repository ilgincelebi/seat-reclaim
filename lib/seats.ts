// The "unused" rule (dry-run-3 Frame decisions #3, #6, #7):
// activities in the last 21 days — 0 = unused, 1-3 = barely used, 4+ = active.
// New joiner / on leave seats show their bracket + tag but never count in
// headline counts or £ figures. Reclaimed seats count only in £ reclaimed.

export type Bracket = "unused" | "barely_used" | "active";
export type SeatTag = "new_joiner" | "on_leave" | null;
export type ActionType = "nudge" | "reclaim";

export interface SeatRow {
  id: string;
  person_name: string;
  team: string | null;
  vendor: string;
  plan: string | null;
  assigned_on: string | null;
  activities_21d: number;
  cost_gbp: number;
  tag: SeatTag;
}

export interface ActionRow {
  seat_id: string;
  action: ActionType;
  note: string | null;
  taken_at: string;
}

export interface DerivedSeat extends SeatRow {
  bracket: Bracket;
  latestAction: ActionRow | null;
  isReclaimed: boolean;
  isNudged: boolean;
  activeAgain: boolean;
  counted: boolean;
}

export interface VendorBreakdown {
  vendor: string;
  onLeave: number;
  newJoiner: number;
  unused: number;
  barelyUsed: number;
  active: number;
}

export interface Stats {
  moneyAtRisk: number;
  unusedCount: number;
  barelyUsedCount: number;
  reclaimedGbp: number;
  reclaimedCount: number;
  vendorBreakdown: VendorBreakdown[];
}

export function getBracket(activities21d: number): Bracket {
  if (activities21d <= 0) return "unused";
  if (activities21d <= 3) return "barely_used";
  return "active";
}

export function deriveSeat(seat: SeatRow, latestAction: ActionRow | null): DerivedSeat {
  const bracket = getBracket(seat.activities_21d);
  const isReclaimed = latestAction?.action === "reclaim";
  const isNudged = latestAction?.action === "nudge";
  return {
    ...seat,
    bracket,
    latestAction,
    isReclaimed,
    isNudged,
    activeAgain: isNudged && bracket === "active",
    counted: seat.tag === null && !isReclaimed,
  };
}

export function computeStats(seats: DerivedSeat[]): Stats {
  let moneyAtRisk = 0;
  let unusedCount = 0;
  let barelyUsedCount = 0;
  let reclaimedGbp = 0;
  let reclaimedCount = 0;

  const byVendor = new Map<string, VendorBreakdown>();
  const vendorRow = (vendor: string) => {
    let row = byVendor.get(vendor);
    if (!row) {
      row = { vendor, onLeave: 0, newJoiner: 0, unused: 0, barelyUsed: 0, active: 0 };
      byVendor.set(vendor, row);
    }
    return row;
  };

  for (const seat of seats) {
    if (seat.isReclaimed) {
      reclaimedGbp += seat.cost_gbp;
      reclaimedCount += 1;
      continue;
    }
    const v = vendorRow(seat.vendor);
    if (seat.tag === "on_leave") v.onLeave += 1;
    else if (seat.tag === "new_joiner") v.newJoiner += 1;
    else if (seat.bracket === "unused") v.unused += 1;
    else if (seat.bracket === "barely_used") v.barelyUsed += 1;
    else v.active += 1;

    if (!seat.counted) continue;
    if (seat.bracket === "unused") {
      moneyAtRisk += seat.cost_gbp;
      unusedCount += 1;
    } else if (seat.bracket === "barely_used") {
      barelyUsedCount += 1;
    }
  }

  return {
    moneyAtRisk,
    unusedCount,
    barelyUsedCount,
    reclaimedGbp,
    reclaimedCount,
    vendorBreakdown: [...byVendor.values()].sort((a, b) => a.vendor.localeCompare(b.vendor)),
  };
}

export function daysSince(dateIso: string, now: Date = new Date()): number {
  const diff = now.getTime() - new Date(dateIso).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

export function formatGbp(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);
}
