import { getSeatsWithClassification } from '@/lib/getSeats';

export async function GET() {
  try {
    const seats = await getSeatsWithClassification();
    return Response.json({ ok: true, count: seats.length, seats });
  } catch {
    return Response.json({ ok: false, error: 'Could not load seats.' }, { status: 500 });
  }
}
