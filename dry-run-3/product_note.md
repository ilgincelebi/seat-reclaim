# Product note — Reclaim Unused AI Seats (dry-run-3)

## The problem

Maya, Head of IT at a 1,200-person company, pays for 1,400 AI licenses
(Claude, OpenAI, Copilot). Renewal is in three months, the CFO wants cuts, and vendor
dashboards show logins — not real use. She needs a short list of seats worth taking
back, and a quick way to act on it, in about 15 minutes a week.

## What "unused" means

Based on number of activities in the last 21 days:
- 0 activities = unused
- 1–3 activities = barely used
- 4+ activities = active

New joiners and people on leave still show their usage bracket, but carry a separate
"new joiner" / "on leave" tag and are excluded from all counts and calculations
(they don't count as unused, barely used, or active, and their cost is not counted
in money at stake). They have no section of their own: they appear in the normal
tables by bracket (unused / barely used in to-review, active in the active table)
with the additional tag.

## What Maya can do

On an idle seat she can either nudge the person or reclaim the seat (with an optional
note). A nudge only records that she nudged — no real email is sent. No other actions.
Nudging is available on both barely used and unused seats. Reclaiming seats is
also available on both barely used and unused seats — so both actions (nudge,
reclaim) apply to both brackets.

## What Maya sees first (main screen order)

1. Main stat (1): £ money at risk, from X unused seats. Unused only (0 activities
   in last 21 days) — barely used does not count in this £ figure. New joiner /
   on leave seats never count (decided earlier).
2. Following stats (3): £X reclaimed (by X reclaimed seats); X unused; Y barely used.
3. Table "to review": unused and barely used seats that have not been nudged.
4. Nudged section: nudged seats, with days since nudged. A nudged seat leaves the
   to-review table and appears here instead, but still counts towards money at risk
   (and the X unused stat) for as long as it remains unused (0 activities).
   Nudged seats that become active again stay here flagged "Active again".
5. Reclaimed table: seats Maya has reclaimed (before the active table).
6. Active table, collapsed by default.
7. Horizontal stacked bar chart by vendor (Claude / OpenAI / Copilot), each vendor
   split into on leave, new joiner, unused, barely used, active.

Empty state: when there are zero counted unused seats, money at risk shows £0 and
the to-review area shows "No unused seats right now". Barely used seats, if any,
are still shown for review below that message.

Error state: failures show plain-language messages only, no technical details or
stack traces. Load failure: "We couldn't load your seats. Please try again."
Save failure (nudge/reclaim): "We couldn't save that — nothing was changed.
Please try again."

All gaps from the double-check are now decided — see the decision log below.

## What we built

All 3 slices, live at https://seat-reclaim.vercel.app (works logged-out/incognito,
mobile-first):
1. Data + rule: Supabase seats/actions tables replaced and seeded (50 seats),
   21-day activity rule in code with tests.
2. Main screen: money-at-risk stat, 3 following stats, to-review, nudged,
   reclaimed and active (collapsed) tables, vendor stacked bar.
3. Actions: nudge / reclaim (optional note) validated server-side and saved to
   the Supabase actions table; every action survives refresh.

## What we left out

Per the brief: real vendor integrations, sign-in, sending real emails, billing,
admin screens, brand identity. Anything else we defer is logged under Scoped-out below.

## How we'd know it helped

1. Primary: £ reclaimed (and X seats reclaimed) before renewal.
2. Secondary: nudged seats that become active again.

No other success metrics.

## What we'd do next

- Replace the seed snapshot with real vendor activity on a rolling 21-day window.
- Send the nudge for real (email/message) instead of only recording it.
- Add a manager-approval step before a reclaim goes through.
- Show the renewal saving over the remaining contract term, not just per month.

## Publish checks and states (2026-12-09)

States:
- Empty state: zero counted unused seats shows £0 money at risk plus
  "No unused seats right now" in the to-review area; barely used seats are still
  shown. Nudged/reclaimed tables show "No one nudged yet." / "No seats reclaimed
  yet." when empty. Implemented in app/page.tsx; not force-triggered live because
  the seed data contains unused seats.
- Loading mode: app/loading.tsx shows "Loading your seats…" while the page loads.
- Error mode: load failure shows "We couldn't load your seats. Please try again."
  with a Try again link; save failure shows "We couldn't save that — nothing was
  changed. Please try again." Invalid, tagged (new joiner / on leave) or already
  reclaimed actions are rejected server-side. No stack traces or technical details
  are shown to Maya.

Publish checks:
- Live link: https://seat-reclaim.vercel.app — verified by fetching production
  (health + seats + homepage) on 2026-12-09.
- Incognito: no sign-in anywhere; all state is server-side in Supabase, no
  browser local storage. Verified logged-out fetches work.
- Mobile: mobile-first layout; user checked on a real phone on 2026-12-09 —
  all working.
- Actions persist: nudge/reclaim tested locally and live — saved to the Supabase
  actions table and still correct after refresh/re-read. Test rows removed;
  actions taken by the user during checking remain as real data.
- Rule test: `npm test` — 8/8 pass (lib/seats.test.ts). `npm run lint` clean.
  `npm run build` passes.
- No secrets in repo: .env.local is untracked and gitignored; the Supabase secret
  key is only read server-side (lib/supabaseServer.ts, imported by server code
  only); Row Level Security is enabled on both Supabase tables.

---

## Decision log

| # | Date | Decision | Why | Status |
|---|------|----------|-----|--------|
| 1 | 2026-12-09 | Fresh start on new branch dry-run-3, new dry-run-3/ folder, GitHub branch of the same name. Only .gitignore, .env.local, AGENTS.md and the Next.js scaffolding (package.json, tsconfig, next.config, eslint, public/) carried over. No product code or product decisions reused from main / dry-run-1 / dry-run-2. | User instruction: this run's product decisions start from scratch. dry-run-2 pending work saved in git stash, recoverable. | Decided |
| 2 | 2026-12-09 | Build in 3 slices: (1) data + unused rule, (2) main screen seat list, (3) action saved for real. Mirrors the brief's own build advice: seed data and the rule first, then the list, then the action. | Thin slices, run after each one, approval gate between slices. | Decided |
| 3 | 2026-12-09 | "Unused" rule: activities in last 21 days — 0 = unused, 1–3 = barely used, 4+ = active. New joiners and on-leave seats show their bracket but get their own tag and are excluded from all counts and calculations. | User decision (Maya's definition). Fair to edge cases the brief calls out: a new joiner or someone on leave isn't a reclaim candidate. | Decided |
| 4 | 2026-12-09 | On an idle seat, Maya's actions are: nudge or reclaim seat, with an optional note. No "ask manager" / "keep" actions. | User decision. Keeps slice 3 small; nudge = record only, no real email. | Decided |
| 5 | 2026-12-09 | Proposed main-screen order: money-at-risk stat first, then reclaimed stats and unused/barely-used counts, to-review table, nudged section with days since nudged, active table collapsed by default, vendor stacked bar (on leave / new joiner / unused / barely used / active per vendor). | User proposal. Covers brief core (seats + unused visible, one focal point). Gaps still open — see "What Maya sees first" in this file. | Decided |
| 6 | 2026-12-09 | Main stat = £ money at risk from unused seats only (0 activities in 21 days). Barely used is not in the £ figure. Exactly 3 following stats: £X reclaimed (by X reclaimed seats), X unused, Y barely used. | User decision. One headline number for the CFO; barely used stays a count to check, not yet "money wasted". | Decided |
| 7 | 2026-12-09 | After a nudge, the seat leaves the to-review table and appears in the nudged section (with days since nudged), but still counts towards money at risk — and the X unused stat — for as long as it remains unused. | User decision. Nudging is not reclaiming: the money is still at risk until the seat is used again or reclaimed, so the headline £ must not drop just because Maya sent a nudge. | Decided |
| 8 | 2026-12-09 | Nudge is available on barely used seats and on unused seats ("she can nudge unused as well"). | User decision. Nudged seats leave to-review per decision #7. Reclaim scope for barely used seats is NOT decided by this — still open. | Decided (nudge scope only) |
| 9 | 2026-12-09 | Reclaim is also available on barely used seats. Both actions (nudge, reclaim) apply to both unused and barely used seats. | User confirmation ("I said she can yes"). Where reclaimed seats appear / how they leave the counts is a separate still-open gap. | Decided |
| 10 | 2026-12-09 | Reclaimed seats appear in their own reclaimed table, placed before the active table (after the nudged section). | User decision. Reclaimed is an outcome Maya acts on, so it sits above the collapsed active table, not buried in it. | Decided |
| 11 | 2026-12-09 | New joiner / on leave seats have no section of their own. They appear in the normal tables by bracket — unused/barely used in to-review, active in active — with an additional "new joiner" / "on leave" tag. Still excluded from all headline counts, stats and £ calculations, and shown in the vendor chart. | User decision. One table per bracket keeps scanning simple; the tag explains why a low-use seat is not a candidate. | Decided |
| 12 | 2026-12-09 | Empty state: zero counted unused seats = £0 money at risk and a "No unused seats right now" message in the to-review area. Barely used seats are still shown for review. | User approval of the proposed example. The brief requires empty moments to be designed, not a blank table. | Decided |
| 13 | 2026-12-09 | Error state: plain-language messages only — load: "We couldn't load your seats. Please try again." Save: "We couldn't save that — nothing was changed. Please try again." No technical details or stack traces shown to Maya. | User approval of the proposed examples. Matches the brief's production-ready bar and Maya being non-technical. | Decided |
| 14 | 2026-12-09 | Success metrics are exactly two, no others added: (1) primary — £ reclaimed and X seats reclaimed before renewal; (2) secondary — nudged seats that become active again. | User decision ("those are the success metrics don't add anything else"). | Decided |
| 15 | 2026-12-09 | Nudged seats that become active again stay visible in the Nudged section flagged "Active again" (days since nudged still shown), rather than disappearing into the collapsed Active table. Once active (4+ activities) they stop counting in money at risk / X unused, count as active in the vendor chart, and also show in the Active table by bracket. Seed data includes 1-2 already-nudged now-active seats so the secondary metric is visible on load. | User approval ("okay cool"). | Decided |
| 16 | 2026-12-09 | Build go-ahead: build all 3 slices, replace the Supabase tables with the dry-run-3 schema + seed, redeploy on Vercel working in incognito and on mobile, every action saved to the Supabase actions table. | User instruction. Incognito-safe means server-side data only, no browser-localStorage state. | Decided |
| 17 | 2026-12-09 | Wrap-up: publish checks + empty/loading/error states recorded in this product note, README added, final repo checks run. Build declared finished. | User instruction after confirming the live site works on their phone. | Decided |
