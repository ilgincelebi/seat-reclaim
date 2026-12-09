import { CATEGORY_ORDER, type DisplayCategory, type VendorBreakdown as VendorBreakdownRow } from '@/lib/aggregate';

const CATEGORY_STYLE: Record<DisplayCategory, { label: string; color: string; textOnFill: string }> = {
  active: { label: 'Active', color: 'var(--status-good)', textOnFill: '#ffffff' },
  barely_used: { label: 'Barely used', color: 'var(--status-warning)', textOnFill: 'var(--status-label-on-warning)' },
  unused: { label: 'Unused', color: 'var(--status-critical)', textOnFill: '#ffffff' },
  new_joiner: { label: 'New joiner', color: 'var(--category-new-joiner)', textOnFill: '#ffffff' },
  on_leave: { label: 'On leave', color: 'var(--category-on-leave)', textOnFill: '#ffffff' },
};

export function VendorBreakdown({ data }: { data: VendorBreakdownRow[] }) {
  return (
    <section aria-label="Seat usage by vendor" className="flex flex-col gap-5">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
        {CATEGORY_ORDER.map((cat) => (
          <li key={cat} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_STYLE[cat].color }} />
            {CATEGORY_STYLE[cat].label}
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-4">
        {data.map((row) => (
          <div key={row.vendor} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-medium">{row.vendor}</p>
              <p className="text-xs text-[var(--text-secondary)]">{row.total} seats</p>
            </div>

            <div
              className="flex h-7 w-full gap-[2px]"
              role="img"
              aria-label={`${row.vendor}: ${CATEGORY_ORDER.map((c) => `${row[c]} ${CATEGORY_STYLE[c].label.toLowerCase()}`).join(', ')}, out of ${row.total} seats`}
            >
              {CATEGORY_ORDER.map((cat) => {
                const count = row[cat];
                if (count === 0) return null;
                const style = CATEGORY_STYLE[cat];
                const showLabel = count / row.total >= 0.15;
                return (
                  <div
                    key={cat}
                    title={`${style.label}: ${count}`}
                    className="flex min-w-[2px] items-center justify-center rounded text-xs font-medium"
                    style={{ flexGrow: count, background: style.color, color: style.textOnFill }}
                  >
                    {showLabel && count}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[var(--text-secondary)]">
              {CATEGORY_ORDER.filter((cat) => row[cat] > 0).map((cat) => (
                <span key={cat} className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: CATEGORY_STYLE[cat].color }} />
                  {row[cat]}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
