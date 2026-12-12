import Link from "next/link";
import { connection } from "next/server";
import BulkNudgeButton from "@/components/BulkNudgeButton";
import SeatActions from "@/components/SeatActions";
import { getSeats } from "@/lib/getSeats";
import {
  RENEWAL_DATE,
  daysBetween,
  formatGbp,
  toDay,
  type DerivedSeat,
  type VendorRow,
} from "@/lib/seats";

function TagPill({ seat }: { seat: DerivedSeat }) {
  if (seat.tag === "new_joiner") return <span className="pill pill-new">New joiner</span>;
  if (seat.tag === "on_leave") return <span className="pill pill-leave">On leave</span>;
  return null;
}

function BucketLabel({ seat }: { seat: DerivedSeat }) {
  if (seat.bucket === "idle") return <span className="bucket-idle">Idle</span>;
  if (seat.bucket === "barely") return <span className="bucket-barely">Barely used</span>;
  return <span>Active</span>;
}

// Nudge and Reclaim always both render. Reclaim is enabled only after a nudge,
// and only while the seat has had no activity since that nudge.
function ActionCell({ seat }: { seat: DerivedSeat }) {
  return <SeatActions seatId={seat.id} reclaimEnabled={seat.isNudged && !seat.activeAgain} />;
}

export default async function Home() {
  // Rule and "today" are evaluated per request, never prerendered.
  await connection();
  const today = toDay(new Date());

  let data;
  try {
    data = await getSeats();
  } catch {
    return (
      <main className="page">
        <h1>Reclaim unused AI seats</h1>
        <p className="empty-note" role="alert">
          We couldn&apos;t load your seats. Please try again.
        </p>
        <Link className="btn btn-primary" href="/">
          Try again
        </Link>
      </main>
    );
  }

  const { seats, stats } = data;
  const reclaimedRows = seats.filter((s) => s.isReclaimed);
  const current = seats.filter((s) => !s.isReclaimed);
  const mainRows = current.filter((s) => s.tag === null && (s.bucket !== "active" || s.isNudged));
  const activeRows = current.filter((s) => s.tag === null && s.bucket === "active" && !s.isNudged);
  const protectedRows = current.filter((s) => s.tag !== null);
  // Reclaimed first so Maya can see what she has already taken back.
  const noActionRows = [...reclaimedRows, ...protectedRows, ...activeRows];
  const daysToRenewal = daysBetween(today, RENEWAL_DATE);
  // Bulk nudge targets: idle seats that haven't been nudged yet.
  const bulkNudgeCount = seats.filter((s) => s.countsAsIdle && !s.isNudged).length;

  const totals = stats.vendorBreakdown.reduce(
    (t, v) => ({
      total: t.total + v.total,
      idle: t.idle + v.idle,
      barely: t.barely + v.barely,
      active: t.active + v.active,
      newJoiner: t.newJoiner + v.newJoiner,
      onLeave: t.onLeave + v.onLeave,
      idleGbpMonth: t.idleGbpMonth + v.idleGbpMonth,
    }),
    { total: 0, idle: 0, barely: 0, active: 0, newJoiner: 0, onLeave: 0, idleGbpMonth: 0 },
  );

  return (
    <main className="page">
      <h1>Reclaim unused AI seats</h1>
      <p className="muted">Which seats had no use in the last 14 days, and what to do about them.</p>

      {/* 1. Focal point */}
      <section className="main-stat" aria-label="Idle seat cost">
        <div className="label">Idle seats cost</div>
        <div className="value">
          {formatGbp(stats.moneyAtRisk)}
          <span className="per">/month</span>
        </div>
        <div className="sub">
          on {stats.idleCount} idle {stats.idleCount === 1 ? "seat" : "seats"} · {formatGbp(stats.moneyAtRisk * 12)} a
          year
        </div>
        {stats.idleCount > 0 ? (
          <BulkNudgeButton count={bulkNudgeCount} />
        ) : (
          <p className="empty-note" role="status">
            No idle seats this week. Nothing to do.
          </p>
        )}
      </section>

      {/* 1b. Secondary stats: reclaimed so far, and time to renewal */}
      <section className="stat-row" aria-label="Reclaimed and renewal">
        <div className="stat-card">
          <div className="value">
            {formatGbp(stats.reclaimedGbpMonth * 12)} a year
          </div>
          <div className="label">
            reclaimed by {stats.reclaimedCount} {stats.reclaimedCount === 1 ? "seat" : "seats"}
          </div>
        </div>
        <div className="stat-card">
          <div className="value">{daysToRenewal} days</div>
          <div className="label">until renewal</div>
        </div>
      </section>

      {/* 2. Vendor breakdown: table on desktop, one line per vendor on mobile */}
      <section aria-labelledby="vendors">
        <h2 id="vendors">Seats by vendor</h2>
        <div className="table-wrap">
          <table className="vendor-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Idle</th>
                <th>Barely</th>
                <th>Active</th>
                <th>New joiner</th>
                <th>On leave</th>
                <th>Idle cost/mo</th>
              </tr>
            </thead>
            <tbody>
              {stats.vendorBreakdown.map((v: VendorRow) => (
                <tr key={v.vendor}>
                  <td>{v.vendor}</td>
                  <td>{v.idle}</td>
                  <td>{v.barely}</td>
                  <td>{v.active}</td>
                  <td>{v.newJoiner}</td>
                  <td>{v.onLeave}</td>
                  <td>{formatGbp(v.idleGbpMonth)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <strong>Total</strong>
                </td>
                <td>
                  <strong>{totals.idle}</strong>
                </td>
                <td>
                  <strong>{totals.barely}</strong>
                </td>
                <td>
                  <strong>{totals.active}</strong>
                </td>
                <td>
                  <strong>{totals.newJoiner}</strong>
                </td>
                <td>
                  <strong>{totals.onLeave}</strong>
                </td>
                <td>
                  <strong>{formatGbp(totals.idleGbpMonth)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="vendor-lines">
          {stats.vendorBreakdown.map((v) => (
            <li key={v.vendor}>
              <strong>{v.vendor}</strong> · {v.idle} idle · {formatGbp(v.idleGbpMonth)}
            </li>
          ))}
        </ul>
        <p className="muted small">{stats.currentSeats} seats in use across {stats.vendorBreakdown.length} vendors.</p>
      </section>

      {/* 3. Main action table */}
      <section aria-labelledby="seats">
        <h2 id="seats">Seats to act on</h2>
        <div className="table-wrap">
          <table className="seat-table">
            <thead>
              <tr>
                <th>Holder</th>
                <th>Vendor</th>
                <th>Use (last 14 days)</th>
                <th>Nudged</th>
                <th>Cost</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              {mainRows.map((seat) => (
                <tr key={seat.id}>
                  <td data-label="Holder">
                    <strong>{seat.holder_name}</strong>
                    <br />
                    <span className="muted small">{seat.holder_email}</span>
                  </td>
                  <td data-label="Vendor">{seat.vendor}</td>
                  <td data-label="Use">
                    <BucketLabel seat={seat} /> · {seat.activeDays} of 14 days
                  </td>
                  <td data-label="Nudged">
                    {seat.daysSinceNudge !== null ? `${seat.daysSinceNudge} days ago` : "Not yet"}
                    {seat.activeAgain && <span className="pill pill-active-again">Active again</span>}
                  </td>
                  <td data-label="Cost">{formatGbp(seat.priceGbpMonth)}/mo</td>
                  <td data-label="Action" className="cell-actions">
                    <ActionCell seat={seat} />
                  </td>
                </tr>
              ))}
              {mainRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted">
                    Nothing to act on right now.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Collapsed: reclaimed first, then protected, then active. Read only. */}
      <details className="group">
        <summary>No action needed ({noActionRows.length})</summary>
        <div className="table-wrap">
          <table className="seat-table">
            <thead>
              <tr>
                <th>Holder</th>
                <th>Vendor</th>
                <th>Status</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {noActionRows.map((seat) => (
                <tr key={seat.id}>
                  <td data-label="Holder">{seat.holder_name}</td>
                  <td data-label="Vendor">{seat.vendor}</td>
                  <td data-label="Status">
                    {seat.isReclaimed && seat.latestAction ? (
                      <span className="pill pill-reclaimed">
                        Reclaimed {daysBetween(toDay(new Date(seat.latestAction.taken_at)), today)}d ago
                      </span>
                    ) : seat.tag !== null ? (
                      <TagPill seat={seat} />
                    ) : (
                      <span className="muted">Active · {seat.activeDays} of 14 days</span>
                    )}
                  </td>
                  <td data-label="Cost">{formatGbp(seat.priceGbpMonth)}/mo</td>
                </tr>
              ))}
              {noActionRows.length === 0 && (
                <tr>
                  <td colSpan={4} className="muted">
                    Nothing here yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </details>

      <p className="footnote">
        Idle = no activity in the last 14 days. Barely used = 1–3 days. Active = 4 or more. New joiners (assigned
        in the last 30 days) and people on leave are protected and never count toward idle cost. Costs are sample
        figures at £20 per seat per month. Renewal date is an assumption: {RENEWAL_DATE}.
      </p>
    </main>
  );
}
