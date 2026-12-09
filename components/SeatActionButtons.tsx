'use client';

import { useFormStatus } from 'react-dom';

const BUTTON_CLASS =
  'min-h-11 min-w-11 rounded-full border border-[var(--text-secondary)]/30 px-4 py-2 text-sm font-medium hover:bg-[var(--text-secondary)]/10 active:bg-[var(--text-secondary)]/20 disabled:opacity-50';

const ACTIONS = ['reclaim', 'nudge', 'keep'] as const;
const LABEL: Record<(typeof ACTIONS)[number], string> = { reclaim: 'Reclaim', nudge: 'Nudge', keep: 'Keep' };
const PENDING_LABEL: Record<(typeof ACTIONS)[number], string> = {
  reclaim: 'Reclaiming…',
  nudge: 'Nudging…',
  keep: 'Keeping…',
};

export function SeatActionButtons() {
  const { pending, data } = useFormStatus();
  const pendingAction = pending ? (data?.get('action') as string | null) : null;

  return (
    <>
      {ACTIONS.map((action) => (
        <button
          key={action}
          type="submit"
          name="action"
          value={action}
          disabled={pending}
          className={BUTTON_CLASS}
        >
          {pendingAction === action ? PENDING_LABEL[action] : LABEL[action]}
        </button>
      ))}
    </>
  );
}
