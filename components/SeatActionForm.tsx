import { takeAction } from '@/lib/takeAction';

const BUTTON_CLASS =
  'rounded-full border border-[var(--text-secondary)]/30 px-3 py-1 text-xs font-medium hover:bg-[var(--text-secondary)]/10';

export function SeatActionForm({ seatId }: { seatId: string }) {
  return (
    <form action={takeAction} className="mt-2 flex flex-wrap gap-2">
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
