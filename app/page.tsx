import { getSeatsWithClassification } from '@/lib/getSeats';
import { getMoneyAtRisk, getVendorBreakdown, sortForDisplay } from '@/lib/aggregate';
import { VendorBreakdown } from '@/components/VendorBreakdown';
import { ActiveSeatsToggle } from '@/components/ActiveSeatsToggle';
import { SeatActionForm } from '@/components/SeatActionForm';

export const instant = false;

export default async function Home() {
  const rows = await getSeatsWithClassification();
  const { totalCost, count } = getMoneyAtRisk(rows);
  const vendorBreakdown = getVendorBreakdown(rows);
  const { idle, active, noActionYet, resolved } = sortForDisplay(rows);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-4 py-8 sm:max-w-2xl sm:px-8">
      <header className="text-center">
        <p className="text-sm text-[var(--text-secondary)]">At risk this month</p>
        <p className="text-5xl font-semibold tracking-tight">
          £{totalCost.toLocaleString()}
          <span className="text-lg font-normal text-[var(--text-secondary)]">/mo</span>
        </p>
        <p className="text-sm text-[var(--text-secondary)]">across {count} idle seat{count === 1 ? '' : 's'}</p>
      </header>

      <VendorBreakdown data={vendorBreakdown} />

      <section aria-label="Seats needing a decision" className="flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-3">
        {idle.length === 0 ? (
          <p className="text-center text-sm text-[var(--text-secondary)] sm:col-span-2">No idle seats right now.</p>
        ) : (
          idle.map(({ seat, classification, latestAction }) => {
            const isUnused = classification.bucket === 'unused';
            return (
              <article key={seat.id} className="rounded-lg border border-[var(--text-secondary)]/20 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{seat.person}</p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {seat.team} &middot; {seat.vendor} {seat.plan}
                    </p>
                  </div>
                  <p className="whitespace-nowrap text-right font-medium">
                    £{seat.cost_per_month}
                    <span className="text-[var(--text-secondary)]">/mo</span>
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="inline-block rounded-full px-2 py-0.5 font-medium"
                    style={{
                      background: isUnused ? 'var(--status-critical)' : 'var(--status-warning)',
                      color: isUnused ? '#ffffff' : 'var(--status-label-on-warning)',
                    }}
                  >
                    {isUnused ? 'Unused' : 'Barely used'}
                  </span>
                  {latestAction === 'nudge' && (
                    <span className="rounded-full border border-[var(--text-secondary)]/30 px-2 py-0.5 text-[var(--text-secondary)]">
                      Nudged
                    </span>
                  )}
                </div>
                <SeatActionForm seatId={seat.id} />
              </article>
            );
          })
        )}
      </section>

      <ActiveSeatsToggle
        seats={resolved}
        summary={`${resolved.length} seat${resolved.length === 1 ? '' : 's'} resolved (reclaimed or kept)`}
      />
      <ActiveSeatsToggle
        seats={active}
        summary={`${active.length} other seat${active.length === 1 ? '' : 's'} look${active.length === 1 ? 's' : ''} fine`}
      />
      <ActiveSeatsToggle
        seats={noActionYet}
        summary={`${noActionYet.length} new joiner / on-leave seat${noActionYet.length === 1 ? '' : 's'} — no action yet`}
      />
    </main>
  );
}
