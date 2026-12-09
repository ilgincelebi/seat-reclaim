import { describe, expect, it } from "vitest";
import {
  computeStats,
  deriveSeat,
  getBracket,
  type ActionRow,
  type SeatRow,
} from "./seats";

const seat = (overrides: Partial<SeatRow>): SeatRow => ({
  id: "s1",
  person_name: "Test Person",
  team: "Product",
  vendor: "Claude",
  plan: "Team",
  assigned_on: "2026-01-01",
  activities_21d: 0,
  cost_gbp: 30,
  tag: null,
  ...overrides,
});

const action = (overrides: Partial<ActionRow>): ActionRow => ({
  seat_id: "s1",
  action: "nudge",
  note: "",
  taken_at: "2026-12-01T09:00:00.000Z",
  ...overrides,
});

describe("getBracket — activities in last 21 days", () => {
  it("0 activities = unused", () => {
    expect(getBracket(0)).toBe("unused");
  });
  it("1-3 activities = barely used", () => {
    expect(getBracket(1)).toBe("barely_used");
    expect(getBracket(3)).toBe("barely_used");
  });
  it("4+ activities = active", () => {
    expect(getBracket(4)).toBe("active");
    expect(getBracket(25)).toBe("active");
  });
});

describe("computeStats", () => {
  it("money at risk counts unused only, never barely used", () => {
    const seats = [
      deriveSeat(seat({ id: "a", activities_21d: 0, cost_gbp: 30 }), null),
      deriveSeat(seat({ id: "b", activities_21d: 2, cost_gbp: 99 }), null),
    ];
    const stats = computeStats(seats);
    expect(stats.moneyAtRisk).toBe(30);
    expect(stats.unusedCount).toBe(1);
    expect(stats.barelyUsedCount).toBe(1);
  });

  it("new joiner / on leave seats never count in headline stats", () => {
    const seats = [
      deriveSeat(seat({ id: "a", activities_21d: 0, cost_gbp: 30, tag: "new_joiner" }), null),
      deriveSeat(seat({ id: "b", activities_21d: 1, cost_gbp: 30, tag: "on_leave" }), null),
    ];
    const stats = computeStats(seats);
    expect(stats.moneyAtRisk).toBe(0);
    expect(stats.unusedCount).toBe(0);
    expect(stats.barelyUsedCount).toBe(0);
    expect(stats.vendorBreakdown[0].newJoiner).toBe(1);
    expect(stats.vendorBreakdown[0].onLeave).toBe(1);
  });

  it("nudged unused seat still counts in money at risk", () => {
    const seats = [deriveSeat(seat({ activities_21d: 0, cost_gbp: 25 }), action({ action: "nudge" }))];
    const stats = computeStats(seats);
    expect(stats.moneyAtRisk).toBe(25);
    expect(stats.unusedCount).toBe(1);
  });

  it("reclaimed seat leaves money at risk and counts only in £ reclaimed", () => {
    const seats = [
      deriveSeat(seat({ id: "a", activities_21d: 0, cost_gbp: 40 }), action({ seat_id: "a", action: "reclaim" })),
    ];
    const stats = computeStats(seats);
    expect(stats.moneyAtRisk).toBe(0);
    expect(stats.reclaimedGbp).toBe(40);
    expect(stats.reclaimedCount).toBe(1);
  });

  it("a nudged seat that is active again is not counted as unused", () => {
    const derived = deriveSeat(seat({ activities_21d: 6 }), action({ action: "nudge" }));
    expect(derived.activeAgain).toBe(true);
    const stats = computeStats([derived]);
    expect(stats.moneyAtRisk).toBe(0);
    expect(stats.unusedCount).toBe(0);
  });
});
