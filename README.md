# Seat Reclaim

Shows Maya (Head of IT) which of her AI seats (Claude/OpenAI/Copilot) look unused, and lets her reclaim, nudge, or keep each one — with the action really saved. See `SPEC.md` for the full context/rules and `product_note.md` for the decision log.

**Live**: https://seat-reclaim.vercel.app

## Running it locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` with your own Supabase project's credentials (names only — get the values from your Supabase dashboard, never commit them):
   ```
   SUPABASE_URL=
   SUPABASE_SECRET_KEY=
   ```
3. Create the `seats`/`actions` tables (see the shape in `SPEC.md` → Context → Data shape) and seed some rows.
4. Run the dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Tests

```bash
npm test
```

Runs unit tests for the `classifySeat`/`getDisplayCategory` rules and the money-at-risk/vendor-breakdown aggregation, plus one integration test that hits the real Supabase project to confirm seats are fetchable server-side.

## Build

```bash
npm run build
```
