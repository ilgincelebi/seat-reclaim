// The unused rule (product_note.md decisions 1–3, 7).
// Active days = distinct days with activity in the last 14 days, today included.
// Idle = 0 days · Barely = 1–3 days · Active = 4+ days.
// New joiner = assigned fewer than 30 days ago. On leave overrides everything.
// Only untagged, unreclaimed idle seats count toward the headline £ figure.
// This runs on the server only: pages and API routes call it with rows from Supabase.

export const WINDOW_DAYS = 14;
export const NEW_JOINER_DAYS = 30;
// ASSUMPTION: the brief says "renewal in three months" from 12 Dec 2026. Confirm the real date with Maya.
export const RENEWAL_DATE = "2027-03-12";

export type Bucket = "idle" | "barely" | "active";
export type Tag = "new_joiner" | "on_leave" | null;
export type ActionType = "nudge" | "reclaim";

export interface SeatRow {
  id: string;
  holder_name: string;
  holder_email: string;
  vendor: string;
  assigned_on: string; // YYYY-MM-DD
  on_leave: boolean;
  price_gbp_month: number | string; // Postgres numeric arrives as a string
}

export interface ActionRow {
  seat_id: string;
  action: ActionType;
  note: string | null;
  taken_at: string; // ISO timestamp
}

export interface DerivedSeat {
  id: string;
  holder_name: string;
  holder_email: string;
  vendor: string;
  assigned_on: string;
  priceGbpMonth: number;
  activeDays: number;
  bucket: Bucket;
  tag: Tag;
  latestAction: ActionRow | null;
  isReclaimed: boolean;
  isNudged: boolean;
  daysSinceNudge: number | null;
  activeSinceNudge: boolean;
  activeAgain: boolean;
  countsAsIdle: boolean;
}

export interface VendorRow {
  vendor: string;
  total: number;
  idle: number;
  barely: number;
  active: number;
  newJoiner: number;
  onLeave: number;
  idleGbpMonth: number;
}

export interface Stats {
  moneyAtRisk: number; // £ per month on counted idle seats
  idleCount: number;
  reclaimedGbpMonth: number;
  reclaimedCount: number;
  currentSeats: number;
  vendorBreakdown: VendorRow[];
}

const DAY_MS = 86_400_000;

/** YYYY-MM-DD for a Date, in UTC. */
export function toDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  return toDay(new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS));
}

/** Whole days from one YYYY-MM-DD to another (to − from). */
export function daysBetween(fromDay: string, toDayStr: string): number {
  return Math.round((Date.parse(`${toDayStr}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / DAY_MS);
}

export function bucketFor(activeDays: number): Bucket {
  if (activeDays <= 0) return "idle";
  if (activeDays <= 3) return "barely";
  return "active";
}

export function tagFor(seat: Pick<SeatRow, "on_leave" | "assigned_on">, today: string): Tag {
  if (seat.on_leave) return "on_leave";
  if (daysBetween(seat.assigned_on, today) < NEW_JOINER_DAYS) return "new_joiner";
  return null;
}

/**
 * Derive a seat's state.
 * activityDays: every day this seat has activity (YYYY-MM-DD), may include days older than the window.
 * actions: this seat's actions, any order.
 */
export function deriveSeat(
  seat: SeatRow,
  activityDays: string[],
  actions: ActionRow[],
  now: Date = new Date(),
): DerivedSeat {
  const today = toDay(now);
  const windowStart = addDays(today, -(WINDOW_DAYS - 1));

  const activeDays = new Set(activityDays.filter((d) => d >= windowStart && d <= today)).size;
  const bucket = bucketFor(activeDays);
  const tag = tagFor(seat, today);

  const latest =
    [...actions].sort((a, b) => Date.parse(b.taken_at) - Date.parse(a.taken_at))[0] ?? null;
  const isReclaimed = latest?.action === "reclaim";
  const isNudged = latest?.action === "nudge";
  const nudgeDay = latest ? toDay(new Date(latest.taken_at)) : null;

  // Any activity on or after the nudge day means the seat is back in use.
  const activeSinceNudge = isNudged && nudgeDay !== null && activityDays.some((d) => d >= nudgeDay);

  return {
    id: seat.id,
    holder_name: seat.holder_name,
    holder_email: seat.holder_email,
    vendor: seat.vendor,
    assigned_on: seat.assigned_on,
    priceGbpMonth: Number(seat.price_gbp_month),
    activeDays,
    bucket,
    tag,
    latestAction: latest,
    isReclaimed,
    isNudged,
    daysSinceNudge: isNudged && nudgeDay !== null ? daysBetween(nudgeDay, today) : null,
    activeSinceNudge,
    activeAgain: activeSinceNudge,
    countsAsIdle: tag === null && bucket === "idle" && !isReclaimed,
  };
}

export function computeStats(seats: DerivedSeat[]): Stats {
  let moneyAtRisk = 0;
  let idleCount = 0;
  let reclaimedGbpMonth = 0;
  let reclaimedCount = 0;
  let currentSeats = 0;

  const byVendor = new Map<string, VendorRow>();
  const row = (vendor: string): VendorRow => {
    let r = byVendor.get(vendor);
    if (!r) {
      r = { vendor, total: 0, idle: 0, barely: 0, active: 0, newJoiner: 0, onLeave: 0, idleGbpMonth: 0 };
      byVendor.set(vendor, r);
    }
    return r;
  };

  for (const seat of seats) {
    if (seat.isReclaimed) {
      reclaimedGbpMonth += seat.priceGbpMonth;
      reclaimedCount += 1;
      continue;
    }
    currentSeats += 1;
    const v = row(seat.vendor);
    v.total += 1;

    if (seat.tag === "on_leave") v.onLeave += 1;
    else if (seat.tag === "new_joiner") v.newJoiner += 1;
    else if (seat.bucket === "idle") v.idle += 1;
    else if (seat.bucket === "barely") v.barely += 1;
    else v.active += 1;

    if (seat.countsAsIdle) {
      idleCount += 1;
      moneyAtRisk += seat.priceGbpMonth;
      v.idleGbpMonth += seat.priceGbpMonth;
    }
  }

  return {
    moneyAtRisk,
    idleCount,
    reclaimedGbpMonth,
    reclaimedCount,
    currentSeats,
    vendorBreakdown: [...byVendor.values()].sort((a, b) => a.vendor.localeCompare(b.vendor)),
  };
}

export function formatGbp(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);
}
