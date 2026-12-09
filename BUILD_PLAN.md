# Build Plan — Seat Reclaim

Four phases. Each is planned in full, the entry below filled in, and only then executed. I do not start a new phase until you approve the previous one.

---

## Phase 1 — Data + rules/definitions + first test + actions defined

**Context**: Nothing exists yet beyond the Supabase health-check route (`app/api/health/route.ts`). We need the real tables, seed data, and the "unused" rule as a tested server-side function, plus the action enum Phase 3 will write.

**Task**:
- Create `seats` and `actions` tables in Supabase with this shape:
  ```
  seats:   id, person, team, vendor (Claude/OpenAI/Copilot), plan, assigned_on,
           last_active, active_days_last_21, on_leave, cost_per_month
  actions: seat_id, action (reclaim/nudge/keep), note, taken_at
  ```
- Seed ~50 realistic-and-messy seats: a mix of vendors/plans, some new joiners (`assigned_on` within the last 21 days), some `on_leave`, a heavy-use team, a few idle seats on pricier plans.
- Write a server-side `classifySeat(seat)` function that:
  - Buckets on `active_days_last_21`: `0` → `"unused"`, `1–3` → `"barely_used"`, `4+` → `"active"`.
  - Also returns caveat flags: `isNewJoiner` (assigned in the last 21 days), `isOnLeave` (from the `on_leave` field).
- Write tests covering: all three bucket boundaries (0, 1, 3, 4), and both caveat flags on/off.
- Define the `reclaim | nudge | keep` action type used by Phase 3's writes.

**Constraints**: No `NEXT_PUBLIC_` env vars. All Supabase calls server-side. No auth. No real vendor integration.

**Done check**: Tests prove `classifySeat` buckets correctly at the 0 / 1–3 / 4+ boundaries and surfaces both caveat flags correctly. Seed rows are fetchable server-side from Supabase.

---

## Phase 2 — Main screen *(to be detailed further before this phase starts)*

**Context**: Maya needs to see her seats and their bucket, understandable in 10 seconds, mobile-first, one clear focal point.

**Task (sketch)**: A server-side route/loader returning seats with their bucket and caveat flags. A main page listing them, unused/barely-used seats visually called out, caveats shown inline (e.g. "new joiner", "on leave"). Mobile-first layout.

**Constraints**: Mobile-first CSS. Data fetched server-side only. No logos/animation/pixel polish.

**Done check**: On a phone-sized viewport, it's clear within ~10 seconds which seats are unused/barely used and which carry a caveat.

---

## Phase 3 — Real actions saved to the database *(to be detailed further before this phase starts)*

**Context**: Maya needs to reclaim, nudge, or keep an idle seat, and that action must really persist.

**Task (sketch)**: A server-side write path to the `actions` table. A per-seat control offering reclaim/nudge/keep. Reflect the saved state in the UI after the write.

**Constraints**: Must be a real DB write, not faked. Server-side only. Basic input validation.

**Done check**: Take an action, refresh the page — the action is still shown as taken.

---

## Phase 4 — Shipping: empty, loading, error moments *(to be detailed further before this phase starts)*

**Context**: Consumer-grade + production-ready bar: graceful empty/loading/error states, mobile pass, no committed secrets, a live link or recording.

**Task (sketch)**: Build an empty state (nothing unused), a loading state, and a friendly error state (no stack traces). Final mobile + copy pass. Confirm `.env.local` stays untracked. Deploy (Vercel already linked) or record a walkthrough. Update README with run instructions. Finalize `product_note.md`.

**Constraints**: No secrets in repo. Errors shown in plain language, never a raw stack trace. Must work on a phone.

**Done check**: An empty-seats state and a forced-error state both look intentional, not broken. `git status` has no `.env.local`. The app is live at a URL or captured in a recording.
