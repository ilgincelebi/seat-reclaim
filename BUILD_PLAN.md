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

## Phase 2 — Main screen

**Context**: Maya needs to see her seats and their bucket, understandable in 10 seconds, responsive from mobile to desktop, one clear focal point. Decided this session: lead with money at risk, show everything (nothing hidden), but keep the clearly-active majority out of the way. Also decided: new joiners and on-leave seats are their own category, excluded from unused/barely_used/active and from the £-at-risk total — no action is taken against them in this first version.

**Task**:
- `getDisplayCategory` (in `lib/aggregate.ts`) resolves each seat to exactly one of 5 categories: `new_joiner` / `on_leave` take priority over the raw bucket, so a seat is never double-counted.
- £ at risk total = sum of `cost_per_month` across `unused` + `barely_used` only (GBP display, no real conversion).
- Vendor breakdown: a horizontal stacked bar per vendor (Claude/OpenAI/Copilot), segmented into the 5 categories with counts shown inline where they fit, plus a per-category count readout and a shared legend.
- Main list: one card per `unused`/`barely_used` seat, sorted by `cost_per_month` descending — person, team, vendor/plan, bucket badge, £ cost.
- Two collapsed, expandable groups below the list: "other seats look fine" (active) and "new joiner / on-leave — no action yet" (noActionYet) — both visible, neither hidden/dropped.
- Responsive layout: single column on mobile, widening (e.g. 2-column idle list) on larger screens via Tailwind breakpoints — no separate desktop build.

**Constraints**: Mobile-first CSS, responsive up to desktop. Data fetched server-side only. No logos/animation/pixel polish. No `NEXT_PUBLIC_` vars.

**Done check**: On a phone-sized viewport, the £ at risk summary and the priciest idle seat are visible within 10 seconds without scrolling; the vendor chart reads correctly without horizontal scroll. On a desktop-sized viewport, the layout widens sensibly rather than staying pinned to a narrow column. Unused/barely_used seats are sorted highest-cost-first; active and no-action-yet seats are each collapsed but visibly accessible.

---

## Phase 3 — Real actions saved to the database *(to be detailed further before this phase starts)*

**Context**: Maya needs to reclaim, nudge, or keep an idle seat, and that action must really persist. Scope note from Phase 2: actions only apply to `unused`/`barely_used` seats — new joiners and on-leave seats get no action controls in this first version.

**Task (sketch)**: A server-side write path to the `actions` table. A per-seat control offering reclaim/nudge/keep. Reflect the saved state in the UI after the write.

**Constraints**: Must be a real DB write, not faked. Server-side only. Basic input validation.

**Done check**: Take an action, refresh the page — the action is still shown as taken.

---

## Phase 4 — Shipping: empty, loading, error moments *(to be detailed further before this phase starts)*

**Context**: Consumer-grade + production-ready bar: graceful empty/loading/error states, mobile pass, no committed secrets, a live link or recording.

**Task (sketch)**: Build an empty state (nothing unused), a loading state, and a friendly error state (no stack traces). Final mobile + copy pass. Confirm `.env.local` stays untracked. Deploy (Vercel already linked) or record a walkthrough. Update README with run instructions. Finalize `product_note.md`.

**Constraints**: No secrets in repo. Errors shown in plain language, never a raw stack trace. Must work on a phone.

**Done check**: An empty-seats state and a forced-error state both look intentional, not broken. `git status` has no `.env.local`. The app is live at a URL or captured in a recording.
