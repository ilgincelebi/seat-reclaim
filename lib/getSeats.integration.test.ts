import { describe, it, expect } from 'vitest';
import { config } from 'dotenv';
import { getSeatsWithClassification } from './getSeats';

config({ path: '.env.local' });

describe('getSeatsWithClassification (hits real Supabase)', () => {
  it('fetches the seeded seats server-side with the right bucket mix', async () => {
    const rows = await getSeatsWithClassification();

    expect(rows.length).toBe(50);

    const counts = { unused: 0, barely_used: 0, active: 0 };
    let newJoiners = 0;
    let onLeave = 0;
    for (const { classification } of rows) {
      counts[classification.bucket]++;
      if (classification.isNewJoiner) newJoiners++;
      if (classification.isOnLeave) onLeave++;
    }

    expect(counts.unused).toBe(14);
    expect(counts.barely_used).toBe(9);
    expect(counts.active).toBe(27);
    expect(newJoiners).toBe(5);
    expect(onLeave).toBe(4);
  });
});
