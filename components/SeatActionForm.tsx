import { takeAction } from '@/lib/takeAction';
import { SeatActionButtons } from './SeatActionButtons';

export function SeatActionForm({ seatId }: { seatId: string }) {
  return (
    <form action={takeAction} className="mt-2 flex flex-wrap gap-3">
      <input type="hidden" name="seatId" value={seatId} />
      <SeatActionButtons />
    </form>
  );
}
