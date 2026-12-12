import { describe, expect, it } from "vitest";
import {
  addDays,
  bucketFor,
  computeStats,
  deriveSeat,
  tagFor,
  toDay,
  type ActionRow,
  type SeatRow,
} from "./seats";

// Fixed "today" so every test is deterministic.
const NOW = new Date("2026-12-12T12:00:00Z");
const TODAY = "2026-12-12";
const daysAgo = (n: number) => addDays(TODAY, -n);

const seat = (overrides: Partial<SeatRow> = {}): SeatRow => ({
  id: "s1",
  holder_name: "Test Person",
  holder_email: "test@acme.test",
  vendor: "Claude",
  assigned_on: daysAgo(200),
  on_leave: false,
  price_gbp_month: 20,
  ...overrides,
});

const action = (overrides: Partial<ActionRow> = {}): ActionRow => ({
  seat_id: "s1",
  action: "nudge",
  note: "",
  taken_at: `${daysAgo(5)}T09:00:00.000Z`,
  ...overrides,
});

describe("bucketFor — active days in the last 14", () => {
  it("0 days is idle", () => {
    expect(bucketFor(0)).toBe("idle");
  });
  it("1 to 3 days is barely", () => {
    expect(bucketFor(1)).toBe("barely");
    expect(bucketFor(3)).toBe("barely");
  });
  it("4 or more days is active", () => {
    expect(bucketFor(4)).toBe("active");
    expect(bucketFor(14)).toBe("active");
  });
});

describe("tagFor — new joiners and leave", () => {
  it("assigned 29 days ago is a new joiner", () => {
    expect(tagFor({ assigned_on: daysAgo(29), on_leave: false }, TODAY)).toBe("new_joiner");
  });
  it("assigned 30 days ago is not a new joiner", () => {
    expect(tagFor({ assigned_on: daysAgo(30), on_leave: false }, TODAY)).toBeNull();
  });
  it("assigned 31 days ago is not a new joiner", () => {
    expect(tagFor({ assigned_on: daysAgo(31), on_leave: false }, TODAY)).toBeNull();
  });
  it("on leave overrides new joiner", () => {
    expect(tagFor({ assigned_on: daysAgo(3), on_leave: true }, TODAY)).toBe("on_leave");
  });
});

describe("deriveSeat — the 14-day window", () => {
  it("counts a day 13 days ago, but not one 14 days ago", () => {
    const seatState = deriveSeat(seat(), [daysAgo(13), daysAgo(14)], [], NOW);
    expect(seatState.activeDays).toBe(1);
    expect(seatState.bucket).toBe("barely");
  });

  it("counts distinct days only", () => {
    const seatState = deriveSeat(seat(), [daysAgo(1), daysAgo(1), daysAgo(2)], [], NOW);
    expect(seatState.activeDays).toBe(2);
  });

  it("no activity in the window is idle and counts toward idle", () => {
    const seatState = deriveSeat(seat(), [], [], NOW);
    expect(seatState.bucket).toBe("idle");
    expect(seatState.countsAsIdle).toBe(true);
  });
});

describe("deriveSeat — nudges and days since nudge", () => {
  it("reports days since the latest nudge", () => {
    const seatState = deriveSeat(seat(), [], [action({ taken_at: `${daysAgo(6)}T09:00:00.000Z` })], NOW);
    expect(seatState.isNudged).toBe(true);
    expect(seatState.daysSinceNudge).toBe(6);
  });

  it("a nudged seat with activity on or after the nudge day is active again", () => {
    const seatState = deriveSeat(
      seat(),
      [daysAgo(0), daysAgo(3)],
      [action({ taken_at: `${daysAgo(6)}T09:00:00.000Z` })],
      NOW,
    );
    expect(seatState.activeSinceNudge).toBe(true);
    expect(seatState.activeAgain).toBe(true);
  });

  it("a nudged seat with no activity since the nudge is not active again", () => {
    const seatState = deriveSeat(seat(), [daysAgo(20)], [action({ taken_at: `${daysAgo(6)}T09:00:00.000Z` })], NOW);
    expect(seatState.activeAgain).toBe(false);
  });

  it("a reclaimed seat is not idle and not nudged", () => {
    const seatState = deriveSeat(seat(), [], [action({ action: "reclaim" })], NOW);
    expect(seatState.isReclaimed).toBe(true);
    expect(seatState.countsAsIdle).toBe(false);
  });
});

describe("computeStats — headline and vendor breakdown", () => {
  it("money at risk is idle seats only, at their monthly price", () => {
    const stats = computeStats([
      deriveSeat(seat({ id: "a", price_gbp_month: 20 }), [], [], NOW),
      deriveSeat(seat({ id: "b", price_gbp_month: 20 }), [daysAgo(1)], [], NOW),
    ]);
    expect(stats.moneyAtRisk).toBe(20);
    expect(stats.idleCount).toBe(1);
  });

  it("new joiners and on-leave seats never count as idle", () => {
    const stats = computeStats([
      deriveSeat(seat({ id: "a", assigned_on: daysAgo(3) }), [], [], NOW),
      deriveSeat(seat({ id: "b", on_leave: true }), [], [], NOW),
    ]);
    expect(stats.moneyAtRisk).toBe(0);
    expect(stats.idleCount).toBe(0);
    const v = stats.vendorBreakdown[0];
    expect(v.newJoiner).toBe(1);
    expect(v.onLeave).toBe(1);
  });

  it("reclaimed seats leave the headline and count in reclaimed £", () => {
    const stats = computeStats([
      deriveSeat(seat({ id: "a", price_gbp_month: 20 }), [], [action({ action: "reclaim" })], NOW),
    ]);
    expect(stats.moneyAtRisk).toBe(0);
    expect(stats.reclaimedGbpMonth).toBe(20);
    expect(stats.reclaimedCount).toBe(1);
    expect(stats.currentSeats).toBe(0);
  });

  it("vendor rows sum to the current seat count", () => {
    const stats = computeStats([
      deriveSeat(seat({ id: "a", vendor: "Claude" }), [], [], NOW),
      deriveSeat(seat({ id: "b", vendor: "Claude" }), [daysAgo(1), daysAgo(2)], [], NOW),
      deriveSeat(seat({ id: "c", vendor: "Copilot" }), [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(4)], [], NOW),
      deriveSeat(seat({ id: "d", vendor: "OpenAI", on_leave: true }), [], [], NOW),
      deriveSeat(seat({ id: "e", vendor: "OpenAI" }), [], [action({ action: "reclaim" })], NOW),
    ]);
    const sum = stats.vendorBreakdown.reduce(
      (n, v) => n + v.idle + v.barely + v.active + v.newJoiner + v.onLeave,
      0,
    );
    expect(sum).toBe(stats.currentSeats);
    expect(stats.currentSeats).toBe(4);
  });
});

describe("toDay", () => {
  it("formats a date as YYYY-MM-DD in UTC", () => {
    expect(toDay(new Date("2026-12-12T23:30:00Z"))).toBe("2026-12-12");
  });
});
