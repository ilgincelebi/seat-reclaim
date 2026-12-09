# Seat Reclaim — Spec

## Working rules (apply for the whole session)
1. All server and database access runs on the server. Keys stay server-side. Never use a `NEXT_PUBLIC_` prefix on any env var.
2. Mobile-first: design and test every screen for a phone-sized viewport first.
3. When you approve a step, I commit using your approval sentence as the commit message, confirm `git status` does not list `.env.local`, then `git push`.
4. I never ask you for keys in chat.
5. Every reply ends with two short lists: **I did** (what changed and how it meets that step's done check) and **You do** (exactly what to text/check next, in order).

## Context (from `CS2 for Product Managers 2.html`)
- **The ask**: "I'm paying for 1,400 AI licenses and I'd bet a third of them haven't been touched in a month. Just tell me whose, and what to do about it."
- **Maya**: Head of IT, 1,200-person company, 1,400 seats across Claude/OpenAI/Copilot, renewal in 3 months, CFO wants cuts, ~15 min/week for this, not technical.
- **Fixed requirements**: show Maya her seats and which look unused (seed data OK); let her act on an idle seat with the action really saved; a small backend with at least one rule I wrote (e.g. how "unused" is decided); a live link or recording.
- **Out of scope**: real vendor integrations, sign-in, real emails, billing, admin screens, brand polish. "Nudge" just needs to be recorded as having happened.
- **Quality bar**: clear in 10 seconds, one focal point, empty/error states handled, works on a phone, actions survive refresh, no secrets committed, errors fail gracefully, the "unused" rule has a test.
- **Suggested data shape** (ours to adjust):
  ```
  seats:   id, person, team, vendor (Claude / OpenAI / Copilot), plan, assigned_on, last_active, cost_per_month
  actions: seat_id, action (reclaim / nudge / keep), note, taken_at
  ```
- **Current repo state**: Next.js 16 + Supabase wired for a server-side read/write round-trip (`app/api/health/route.ts`), env vars `SUPABASE_URL` / `SUPABASE_SECRET_KEY` already in `.env.local` (gitignored, currently empty), hosting already linked to Vercel. No `seats`/`actions` tables, no UI, no tests yet.

## Build plan — 4 phases, approve each before the next starts

### Phase 1 — Data + rules + first test
- **Context**: nothing exists yet beyond the health-check route. Need the real tables, seed data, and the "unused" rule as a testable server-side function.
- **Task**: create `seats` and `actions` tables in Supabase (dashboard/SQL editor); seed ~50 realistic-and-messy seats across Claude/OpenAI/Copilot (new joiners, people on leave, a heavy-use team, a few idle seats on pricier plans); write a server-side `isUnused(seat)` rule; write one test for it.
- **Constraints**: no `NEXT_PUBLIC_` vars; all Supabase calls server-side; no auth; no real vendor integration.
- **Done check**: a test proves `isUnused` returns the right answer on sample dates; seed rows are fetchable server-side from Supabase.

### Phase 2 — Main screen
- **Context**: Maya needs to see her seats and which look unused, understandable in 10 seconds, mobile-first, one clear focal point.
- **Task**: a server-side route/loader that returns seats with the unused flag; a main page listing them, unused ones visually called out, mobile-first layout.
- **Constraints**: mobile-first CSS; data fetched server-side only; no logos/animation/pixel polish.
- **Done check**: on a phone-sized viewport, the list loads and it's clear in ~10 seconds which seats are unused.

### Phase 3 — Actions + saved
- **Context**: Maya needs to act (reclaim/nudge/keep) on an idle seat, and that action must really persist.
- **Task**: a server-side write path to `actions`; a per-seat control to take an action; reflect the saved state in the UI.
- **Constraints**: action must be a real DB write, not faked; server-side only; basic input validation.
- **Done check**: take an action, refresh the page — the action is still shown as taken.

### Phase 4 — Shipping: empty, loading, error
- **Context**: production-ready + consumer-grade bar: graceful empty/loading/error states, mobile pass, no committed secrets, a live link or recording.
- **Task**: build empty state (nothing unused), loading state, friendly error state (no stack traces); final mobile + copy pass; confirm `.env.local` untracked; deploy (Vercel already linked) or record a walkthrough; update README with run instructions; finalize `product_note.md`.
- **Constraints**: no secrets in repo; errors shown in plain language, never a raw stack trace; must work on a phone.
- **Done check**: an empty-seats state and a forced-error state both look intentional, not broken; `git status` has no `.env.local`; the app is live at a URL or captured in a recording.
