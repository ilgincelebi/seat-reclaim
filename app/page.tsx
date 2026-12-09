import Link from "next/link";
import SeatActions from "@/components/SeatActions";
import { getSeats } from "@/lib/getSeats";
import {
  daysSince,
  formatGbp,
  type DerivedSeat,
  type VendorBreakdown,
} from "@/lib/seats";


function TagPill({ seat }: { seat: DerivedSeat }) {
  if (seat.tag === "new_joiner") return <span className="pill pill-new">New joiner</span>;
  if (seat.tag === "on_leave") return <span className="pill pill-leave">On leave</span>;
  return null;
}

function BracketLabel({ seat }: { seat: DerivedSeat }) {
  if (seat.bracket === "unused") return <span className="bracket-unused">Unused</span>;
  if (seat.bracket === "barely_used") return <span className="bracket-barely">Barely used</span>;
  return <span>Active</span>;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso),
  );
}

function VendorBar({ row }: { row: VendorBreakdown }) {
  const total = row.onLeave + row.newJoiner + row.unused + row.barelyUsed + row.active;
  const seg = (n: number, cls: string) =>
    total > 0 && n > 0 ? (
      <div key={cls} className={`chart-seg ${cls}`} style={{ width: `${(n / total) * 100}%` }} title={`${n}`} />
    ) : null;
  return (
    <div className="chart-row">
      <div className="chart-label">{row.vendor}</div>
      <div className="chart-bar" role="img" aria-label={`${row.vendor}: ${total} current seats`}>
        {seg(row.onLeave, "seg-on-leave")}
        {seg(row.newJoiner, "seg-new-joiner")}
        {seg(row.unused, "seg-unused")}
        {seg(row.barelyUsed, "seg-barely")}
        {seg(row.active, "seg-active")}
      </div>
    </div>
  );
}

export default async function Home() {
  let data;
  try {
    data = await getSeats();
  } catch {
    return (
      <main className="page">
        <h1>Reclaim unused AI seats</h1>
        <p>We couldn&apos;t load your seats. Please try again.</p>
        <Link className="btn btn-primary" href="/">
          Try again
        </Link>
      </main>
    );
  }

  const { seats, stats } = data;
  const toReview = seats.filter((s) => !s.isReclaimed && !s.isNudged && s.bracket !== "active");
  const nudged = seats.filter((s) => !s.isReclaimed && s.isNudged);
  const reclaimed = seats.filter((s) => s.isReclaimed);
  const active = seats.filter((s) => !s.isReclaimed && s.bracket === "active");

  return (
    <main className="page">
      <h1>Reclaim unused AI seats</h1>
      <p className="muted">Which seats look unused, and what to do about them.</p>

      <section className="main-stat" aria-label="Money at risk">
        <div className="label">Money at risk</div>
        <div className="value">{formatGbp(stats.moneyAtRisk)}</div>
        <div className="sub">
          from {stats.unusedCount} unused {stats.unusedCount === 1 ? "seat" : "seats"} · per month
        </div>
      </section>

      <section className="following-stats" aria-label="Seat summary">
        <div className="stat-card">
          <div className="value">{formatGbp(stats.reclaimedGbp)}</div>
          <div className="label">reclaimed · {stats.reclaimedCount} seats</div>
        </div>
        <div className="stat-card">
          <div className="value">{stats.unusedCount}</div>
          <div className="label">unused seats</div>
        </div>
        <div className="stat-card">
          <div className="value">{stats.barelyUsedCount}</div>
          <div className="label">barely used seats</div>
        </div>
      </section>

      <h2>To review</h2>
      {stats.unusedCount === 0 && <p className="empty-note">No unused seats right now</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Person</th>
              <th>Vendor</th>
              <th>Use (21 days)</th>
              <th>Cost</th>
              <th>What to do</th>
            </tr>
          </thead>
          <tbody>
            {toReview.map((seat) => (
              <tr key={seat.id}>
                <td>
                  {seat.person_name}
                  <TagPill seat={seat} />
                  <br />
                  <span className="muted">{seat.team}</span>
                </td>
                <td>
                  {seat.vendor}
                  <br />
                  <span className="muted">{seat.plan}</span>
                </td>
                <td>
                  <BracketLabel seat={seat} /> · {seat.activities_21d} activities
                </td>
                <td>{formatGbp(seat.cost_gbp)}/mo</td>
                <td>{seat.tag === null ? <SeatActions seatId={seat.id} /> : <span className="muted">—</span>}</td>
              </tr>
            ))}
            {toReview.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  Nothing to review right now.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>Nudged</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Person</th>
              <th>Vendor</th>
              <th>Use (21 days)</th>
              <th>Nudged</th>
              <th>What to do</th>
            </tr>
          </thead>
          <tbody>
            {nudged.map((seat) => (
              <tr key={seat.id}>
                <td>
                  {seat.person_name}
                  <TagPill seat={seat} />
                  {seat.activeAgain && <span className="pill pill-active-again">Active again</span>}
                  <br />
                  <span className="muted">{seat.team}</span>
                </td>
                <td>{seat.vendor}</td>
                <td>
                  <BracketLabel seat={seat} /> · {seat.activities_21d} activities
                  <br />
                  <span className="muted">{formatGbp(seat.cost_gbp)}/mo</span>
                </td>
                <td>
                  {seat.latestAction ? `${daysSince(seat.latestAction.taken_at)}d ago` : "—"}
                  {seat.latestAction?.note ? (
                    <>
                      <br />
                      <span className="muted">“{seat.latestAction.note}”</span>
                    </>
                  ) : null}
                </td>
                <td>
                  {!seat.activeAgain && seat.tag === null ? (
                    <SeatActions seatId={seat.id} mode="reclaimOnly" />
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
              </tr>
            ))}
            {nudged.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  No one nudged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>Reclaimed</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Person</th>
              <th>Vendor</th>
              <th>Saved</th>
              <th>Reclaimed</th>
            </tr>
          </thead>
          <tbody>
            {reclaimed.map((seat) => (
              <tr key={seat.id}>
                <td>
                  {seat.person_name}
                  <br />
                  <span className="muted">{seat.team}</span>
                </td>
                <td>{seat.vendor}</td>
                <td>{formatGbp(seat.cost_gbp)}/mo</td>
                <td>
                  {seat.latestAction ? formatDate(seat.latestAction.taken_at) : "—"}
                  {seat.latestAction?.note ? (
                    <>
                      <br />
                      <span className="muted">“{seat.latestAction.note}”</span>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
            {reclaimed.length === 0 && (
              <tr>
                <td colSpan={4} className="muted">
                  No seats reclaimed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>Active</h2>
      <details>
        <summary>{active.length} active seats</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Person</th>
                <th>Vendor</th>
                <th>Activities (21 days)</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {active.map((seat) => (
                <tr key={seat.id}>
                  <td>
                    {seat.person_name}
                    <TagPill seat={seat} />
                    {seat.activeAgain && <span className="pill pill-active-again">Active again</span>}
                  </td>
                  <td>{seat.vendor}</td>
                  <td>{seat.activities_21d}</td>
                  <td>{formatGbp(seat.cost_gbp)}/mo</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <h2>Seats by vendor</h2>
      {stats.vendorBreakdown.map((row) => (
        <VendorBar key={row.vendor} row={row} />
      ))}
      <div className="legend">
        <span>
          <span className="swatch seg-on-leave" /> On leave ({stats.vendorBreakdown.reduce((n, r) => n + r.onLeave, 0)})
        </span>
        <span>
          <span className="swatch seg-new-joiner" /> New joiner ({stats.vendorBreakdown.reduce((n, r) => n + r.newJoiner, 0)})
        </span>
        <span>
          <span className="swatch seg-unused" /> Unused ({stats.vendorBreakdown.reduce((n, r) => n + r.unused, 0)})
        </span>
        <span>
          <span className="swatch seg-barely" /> Barely used ({stats.vendorBreakdown.reduce((n, r) => n + r.barelyUsed, 0)})
        </span>
        <span>
          <span className="swatch seg-active" /> Active ({stats.vendorBreakdown.reduce((n, r) => n + r.active, 0)})
        </span>
      </div>

      <p className="footnote">
        Activities counted over the last 21 days: unused = 0, barely used = 1–3, active = 4+. New joiners and
        people on leave are tagged and never count in the headline figures. Reclaimed seats count only in
        “£ reclaimed”.
      </p>
    </main>
  );
}
