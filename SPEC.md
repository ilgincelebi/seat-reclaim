# Seat Reclaim — Spec

## Working rules (apply for the whole session)
1. All server and database access runs on the server. Keys stay server-side. Never use a `NEXT_PUBLIC_` prefix on any env var.
2. Mobile-first: design and test every screen for a phone-sized viewport first.
3. When you approve a step, I commit using your approval sentence as the commit message, confirm `git status` does not list `.env.local`, then `git push`.
4. I never ask you for keys in chat.
5. Every reply ends with two short lists: **I did** (what changed and how it meets that step's done check) and **You do** (exactly what to text/check next, in order).
6. Act like a senior software engineer: if something you suggest doesn't make sense, would introduce a bug, or risks finishing and pushing this build within the time we have, I flag it and suggest deferring it rather than just implementing it as asked.

## Context (from `CS2 for Product Managers 2.html`)
- **The ask**: "I'm paying for 1,400 AI licenses and I'd bet a third of them haven't been touched in a month. Just tell me whose, and what to do about it."
- **Maya**: Head of IT, 1,200-person company, 1,400 seats across Claude/OpenAI/Copilot, renewal in 3 months, CFO wants cuts, ~15 min/week for this, not technical.
- **Fixed requirements**: show Maya her seats and which look unused (seed data OK); let her act on an idle seat with the action really saved; a small backend with at least one rule I wrote (how "unused" is decided); a live link or recording.
- **Out of scope**: real vendor integrations, sign-in, real emails, billing, admin screens, brand polish. "Nudge" just needs to be recorded as having happened.
- **Quality bar**: clear in 10 seconds, one focal point, empty/error states handled, works on a phone, actions survive refresh, no secrets committed, errors fail gracefully, the "unused" rule has a test.
- **Decisions made this session** (see `product_note.md` for the running log):
  - Unused rule is bucketed by `active_days_last_21`: `0` → unused, `1–3` → barely_used, `4+` → active.
  - Actions: reclaim, nudge, keep.
  - Edge cases (new joiner, on leave) are not excluded from the rule — flagged as UI caveats instead. "Rare but important" usage is a stated assumption/limitation, not a coded rule.
  - Deferred: scaling the 21-day window by actual leave dates, and a "stale nudge" re-evaluation rule — both would add schema/rule complexity beyond Phase 1's scope.
- **Data shape**:
  ```
  seats:   id, person, team, vendor (Claude / OpenAI / Copilot), plan, assigned_on,
           last_active, active_days_last_21, on_leave, cost_per_month
  actions: seat_id, action (reclaim / nudge / keep), note, taken_at
  ```
- **Current repo state**: Next.js 16 + Supabase wired for a server-side read/write round-trip (`app/api/health/route.ts`), env vars `SUPABASE_URL` / `SUPABASE_SECRET_KEY` already in `.env.local` (gitignored), hosting already linked to Vercel. No `seats`/`actions` tables, no UI, no tests yet.

## Build plan
Full phase-by-phase detail (context, task, constraints, done check per phase) lives in `BUILD_PLAN.md`. Four phases, approved one at a time:
1. Data + rules/definitions + first test + actions defined
2. Main screen
3. Real actions saved to the database
4. Shipping — empty, loading, and error moments
