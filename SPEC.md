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
  - New joiner (assigned in the last 21 days) and on-leave seats are their own exclusive category — not folded into unused/barely_used/active, excluded from the £-at-risk total, no action taken against them in this first version.
  - "Rare but important" usage is a stated assumption/limitation, not a coded rule (can't be detected from usage data alone).
  - £ at risk is the lead figure, idle seats sorted by cost descending; active and new-joiner/on-leave seats are each collapsed into their own expandable group, not hidden. Responsive mobile → desktop.
- **What's left out** (deferred, not coded):
  - Scaling the 21-day activity window by actual leave dates (would need leave start/end dates, not just a flag, plus ratio-based rule logic).
  - A "stale nudge" re-evaluation rule (re-checking a seat after it was nudged) — depends on action history, not just usage data.
  - "Rare but important" usage detection — not derivable from the data we have.
- **Open / not yet decided**:
  - **How success is measured** (`product_note.md` → "How I measure success") is still a placeholder — the brief wants a measurable metric beyond usage counts, not yet defined.
  - Row Level Security is disabled on `seats`/`actions` in Supabase (flagged by Supabase's own advisor during Phase 1) — not fixed, by design, since fixing it without policies would lock the app out and there's no auth yet to scope policies to.
  - The chart/list/two collapsed groups together are more than one focal point — acceptable so far, but worth watching against the brief's "clear in 10 seconds" bar as phases are added.
  - No real phone has actually looked at this yet — responsive CSS + a dev-server check only.
  - `prompts/` currently holds only an unrelated trivial session log, not this session's actual prompts/decisions — the brief's submission needs real prompt capture.
- **Data shape**:
  ```
  seats:   id, person, team, vendor (Claude / OpenAI / Copilot), plan, assigned_on,
           last_active, active_days_last_21, on_leave, cost_per_month
  actions: seat_id, action (reclaim / nudge / keep), note, taken_at
  ```
- **Current repo state**: Phases 1–2 built and pushed — `seats`/`actions` tables seeded (50 rows), `classifySeat`/`getDisplayCategory` rules with 18 passing tests, main screen (£ at risk, vendor chart, idle list, two collapsed groups) live on `localhost:3000`. No `actions` have been written yet (Phase 3). Not deployed to Vercel yet; README still the default create-next-app one (both Phase 4).

## Build plan
Full phase-by-phase detail (context, task, constraints, done check per phase) lives in `BUILD_PLAN.md`. Four phases, approved one at a time:
1. Data + rules/definitions + first test + actions defined
2. Main screen
3. Real actions saved to the database
4. Shipping — empty, loading, and error moments
