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
- **Resolved since**: success metric decided (£ reclaimed/mo, seats reclaimed, nudges sent — in `product_note.md`); RLS enabled with no policies (default-deny, costs nothing since the app only uses the service-role key); deployed — Vercel's GitHub integration was already auto-deploying on push, live at https://seat-reclaim.vercel.app.
- **Still open**:
  - No real phone has looked at this. I tried to verify via the Chrome browser tool in this environment, but its window-resize tool didn't actually change the viewport (confirmed stuck at 1680px via JS even after resizing) — I stopped rather than keep burning time on it (rule 6). **You should check the live link on an actual phone before calling this done.**
  - `prompts/` still holds only an unrelated trivial session log — you said you'd send this session's real prompts for me to add; none received yet.
  - The chart/list/three collapsed groups together are more than one focal point — acceptable so far, but worth a last look against the brief's "clear in 10 seconds" bar.
- **Data shape**:
  ```
  seats:   id, person, team, vendor (Claude / OpenAI / Copilot), plan, assigned_on,
           last_active, active_days_last_21, on_leave, cost_per_month
  actions: seat_id, action (reclaim / nudge / keep), note, taken_at
  ```
- **Current repo state**: Phases 1–4 built. Reclaim/nudge/keep actions persist to Supabase with a server-side guard; loading/error states added; README rewritten; live at https://seat-reclaim.vercel.app.

## Build plan
Full phase-by-phase detail (context, task, constraints, done check per phase) lives in `BUILD_PLAN.md`. Four phases, approved one at a time:
1. Data + rules/definitions + first test + actions defined
2. Main screen
3. Real actions saved to the database
4. Shipping — empty, loading, and error moments
