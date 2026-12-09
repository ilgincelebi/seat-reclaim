# Reclaim Unused AI Seats (dry-run-3)

A small web app for Maya, Head of IT: she pays for 1,400 AI licenses
(Claude / OpenAI / Copilot) and needs to know which seats look unused — and what to
do about them — in about 15 minutes a week.

Live: https://seat-reclaim.vercel.app (no sign-in; works in incognito and on mobile)

Product decisions, the spec with the 3-slice build plan, and the full decision log
are in `dry-run-3/spec.md` and `dry-run-3/product_note.md`.

## The rule

Activities in the last 21 days decide each seat's bracket:

- 0 = unused (counts in "£ money at risk")
- 1-3 = barely used
- 4+ = active

New joiners and people on leave show their bracket plus a tag, but never count in
headline stats or £ figures. Maya can nudge or reclaim an unused or barely used
seat; both actions are saved to the database. A nudged seat stays in money at risk
while still unused; a reclaimed seat counts only in "£ reclaimed".

## Run locally

```bash
npm install
npm run dev
```

Needs a `.env.local` (never commit it):

```text
SUPABASE_URL=...
SUPABASE_SECRET_KEY=...
SUPABASE_ACCESS_TOKEN=...   # only needed to (re)create tables via the Management API
```

Database schema + seed (50 seats) live in `dry-run-3/supabase/schema.sql`.

## Verify

```bash
npm test          # rule tests (lib/seats.test.ts)
npm run lint
npm run build
```

## Structure

- `lib/seats.ts` — the unused rule + stats (tested)
- `lib/getSeats.ts`, `lib/supabaseServer.ts` — server-side Supabase access
- `app/page.tsx` — main screen: money-at-risk stat, to-review / nudged / reclaimed /
  active tables, vendor stacked bar; empty, loading and error states included
- `app/api/seats` — seats + stats JSON · `app/api/actions` — save nudge/reclaim ·
  `app/api/health` — health check
- `components/SeatActions.tsx` — note + Nudge / Reclaim buttons per seat
