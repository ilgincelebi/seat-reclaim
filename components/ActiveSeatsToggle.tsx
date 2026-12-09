'use client';

import { useState } from 'react';
import type { SeatWithClassification } from '@/lib/getSeats';

export function ActiveSeatsToggle({ seats, summary }: { seats: SeatWithClassification[]; summary: string }) {
  const [open, setOpen] = useState(false);

  if (seats.length === 0) return null;

  return (
    <div className="rounded-lg border border-[var(--text-secondary)]/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-[var(--text-secondary)]"
      >
        <span>{summary}</span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <ul className="divide-y divide-[var(--text-secondary)]/10 border-t border-[var(--text-secondary)]/20">
          {seats.map(({ seat, latestAction }) => (
            <li key={seat.id} className="flex items-center justify-between px-4 py-2 text-sm">
              <span>
                {seat.person} <span className="text-[var(--text-secondary)]">&middot; {seat.team}</span>
                {latestAction && (
                  <span className="ml-2 rounded-full border border-[var(--text-secondary)]/30 px-2 py-0.5 text-xs capitalize text-[var(--text-secondary)]">
                    {latestAction}
                  </span>
                )}
              </span>
              <span className="text-[var(--text-secondary)]">
                {seat.vendor} &middot; £{seat.cost_per_month}/mo
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
