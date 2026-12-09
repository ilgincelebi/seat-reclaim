import { takeAction } from '@/lib/takeAction';

const BUTTON_CLASS =
  'min-h-11 min-w-11 rounded-full border border-[var(--text-secondary)]/30 px-4 py-2 text-sm font-medium hover:bg-[var(--text-secondary)]/10 active:bg-[var(--text-secondary)]/20';

export function SeatActionForm({ seatId }: { seatId: string }) {
  return (
    <form action={takeAction} className="mt-2 flex flex-wrap gap-3">
      <input type="hidden" name="seatId" value={seatId} />
      <button type="submit" name="action" value="reclaim" className={BUTTON_CLASS}>
        Reclaim
      </button>
      <button type="submit" name="action" value="nudge" className={BUTTON_CLASS}>
        Nudge
      </button>
      <button type="submit" name="action" value="keep" className={BUTTON_CLASS}>
        Keep
      </button>
    </form>
  );
}
