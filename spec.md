# Seat Reclaim: Spec and Working Notes

Status: draft, awaiting approval before Phase 1 starts.
Source of truth for product decisions: `product_note.md`. This file covers how we build it.

## 1. Working rules (apply to every step)

- **Env vars:** never use the `NEXT_PUBLIC_` prefix. Server-side only unless there is a documented reason.
- **Keys:** never ask for API keys, tokens or passwords in chat. If one is needed, the user sets it in the hosting dashboard or `.env.local`.
- **Commit and push gate:** when a step is confirmed, run `git status` and confirm `.env.local` is not listed. Only then `git commit` and `git push`.
- **Commit messages** end with:
  `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`
- **Reply format:** every reply ends with two short lists:
  1. **What I changed, and how it meets the done check.**
  2. **What you do:** what to test, check and click, in order.
- **Design:** mobile first. Layouts are built at 375px first, then scaled up. Thumb-friendly targets (at least 44px).
- **Currency:** £ (UK). The product note used $ in places. This spec uses £; the product note will be updated to match.
- **Stop points:** after each slice, stop, ask for confirmation, then commit. Do not start the next slice until confirmed.

## 2. Product summary

- **Problem:** Maya (Head of IT, 1,200-person company) pays for about 1,400 AI seats across Claude, OpenAI and Copilot. She can't tell which are unused before renewal in three months.
- **Rule:** active days in the last 14 days.
  - Idle = 0 days
  - Barely = 1–3 days
  - Active = 4+ days
  - New joiner (assigned in the last 30 days) and On leave are excluded from idle.
- **Flow:** Nudge, then Reclaim. No reclaim without a prior nudge. Activity is re-checked at reclaim.
- **Success metric:** annual £ reclaimed.

## 3. Stack (assumed, confirm at slice A)

- Next.js (App Router), TypeScript, Tailwind, deployed on Vercel.
- Supabase (Postgres) for seats, sample data and actions.
- Sample data seeded from a script. No live vendor APIs in V1.
- Price per seat: sample **£20 per seat per month** (assumption, not from a contract).

## 4. Build plan

### Phase 1: Sample data, unused rule and tests

**Slice A: Sample data and unused rule**
- **Context:** the rule and buckets are in the product note. Maya needs a dataset that covers every case.
- **Task:**
  - Seed about 1,400 seats across Claude, OpenAI and Copilot.
  - Include every type: Idle, Barely, Active, New joiner, On leave, a person holding seats on two vendors, and a nudged seat.
  - Build a pure function `classifyBucket(seat, today)` with the rules above.
  - Write unit tests for every boundary: 0, 1, 3, 4 days; new joiner at 29 and 31 days; on leave overrides idle.
- **Constraints:**
  - The rule is one pure function with no database access.
  - Seeding is idempotent (safe to run twice).
  - No `NEXT_PUBLIC_` variables.
- **Done check:**
  - Tests pass.
  - Seed produces 1,400 seats, and each bucket has at least one example.
  - Vendor totals sum to 1,400.

**Slice B: Main screen with seed data**
- **Context:** this is the first screen Maya sees. One focal point, the headline.
- **Task, in order on the page:**
  1. **Headline:** "£X/month on N idle seats" with a "Nudge all idle (N)" button directly under it.
  2. **Vendor breakdown:** full table on desktop; one line per vendor on mobile ("Claude · 120 idle · £X"). Tapping a vendor filters the list.
  3. **Main action table:** one row per seat, with bucket tag, days since nudge, and Nudge and Reclaim buttons. Mobile shows cards.
  4. **Collapsed groups at the bottom:** "Active (N) ▸" (read-only) and "Protected (N) ▸" (new joiners and on leave).
  - Empty state: "No idle seats this week. Nothing to do."
  - Error state: "Couldn't load [vendor] usage. Showing data from [date]."
- **Constraints:**
  - Mobile first. Headline and first Nudge button visible at 375px without scrolling.
  - Reads from seed data only. Nudge and Reclaim do not write yet; they update in-memory state only.
  - No `NEXT_PUBLIC_` variables.
- **Done check:**
  - At 375px, the headline and first Nudge are visible without scrolling.
  - The "Nudge all idle" count matches the idle total.
  - Vendor totals match the table.
  - Empty and error states can be forced and render correctly.
  - Maya's 10-second test passes: she reads the headline and knows what to do.

### Phase 2 (after Phase 1): Actions saved in SQL

**Slice C: Actions saved in Supabase**
- **Context:** nudges and reclaims must survive a reload and be auditable.
- **Task:**
  - Table `seat_actions`: id, seat_id, action (`nudge` | `reclaim`), created_at, actor.
  - Nudge and Reclaim write rows. Reclaim is rejected server-side if no prior nudge exists, or if activity is seen after the nudge.
  - "Days since nudge" is derived from the latest nudge row.
  - Bulk nudge skips seats already nudged.
  - Re-idle after a nudge restarts the cycle with "nudged before".
- **Constraints:**
  - Server-side enforcement. Client checks are for display only.
  - No vendor writes. Nothing is sent or revoked for real.
  - Keys stay server-side and are set in the dashboard, never pasted in chat.
- **Done check:**
  - Reclaim without a nudge returns an error.
  - Reclaim after activity is blocked.
  - State survives a page reload.
  - Bulk nudge skips already-nudged seats.

## 5. Per-slice approval template

Before building each slice, share:

- **Context:** why this slice matters.
- **Task:** what gets built.
- **Constraint:** what must not change.
- **Done check:** how we'll know it's finished.

Wait for approval. Then build. Then stop, confirm, and commit.

## 6. Open items

- Confirm the stack (Next.js, Supabase, Vercel) at slice A.
- Confirm the sample price per seat (£20/month assumed).
- Update `product_note.md` from $ to £.
- Per-seat counting is confirmed.
