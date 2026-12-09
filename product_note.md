# Product Note — Decision Log

## Maya's problem
Maya can't tell which of her 1,400 AI seats are genuinely used, so she can't credibly cut costs before renewal.

## What she needs
A short, trustworthy list of seats worth acting on, and a fast way to act on each one.

## What success looks like
She reviews her seat list and takes at least one real action (reclaim/nudge/keep) in under 15 minutes, without asking anyone else first.

## What "unused" means
Bucketed by `active_days_last_21`: 0 active days = unused, 1–3 = barely used, 4+ = active.

## What I built
Phase 1: `seats`/`actions` tables (with `active_days_last_21` and `on_leave` added), 50 seeded seats, a pure `classifySeat` rule with caveat flags, and 11 passing tests (unit + a real-Supabase fetch).
Phase 2: main screen leads with a £ at risk total, unused/barely_used seats sorted by cost descending, active seats and new-joiner/on-leave seats each collapsed into their own expandable line, and a per-vendor horizontal stacked chart (5 mutually-exclusive categories with counts) between the summary and the list. Responsive from mobile up to desktop.
Phase 3: reclaim/nudge/keep buttons on each idle seat, written to the `actions` table via a server action with a server-side guard (only unused/barely_used seats are actionable). Reclaimed/kept seats move to a "Resolved" group and drop out of the £-at-risk total; a nudge leaves the seat at risk but tags it "Nudged". Verified end-to-end against the real database (£ total recalculated correctly after a reclaim).
Phase 4: loading skeleton and a friendly error boundary (no stack traces shown), README rewritten with real run instructions, and deployed — turned out Vercel's GitHub integration had already been auto-deploying every push; live at https://seat-reclaim.vercel.app.

## What I left out
Scaling the 21-day activity window by actual leave dates (would need leave start/end dates, not just a flag, plus ratio-based rule logic) — deferred.
A "stale nudge" re-evaluation rule (re-checking a seat after it was nudged) — deferred, since it depends on action history, not just usage data.

## How I measure success
Three numbers from the `actions` table: £ reclaimed per month (cost of seats whose latest action is reclaim), number of seats reclaimed, and number of nudges sent.

## Assumptions
New joiners (assigned in the last 21 days) and on-leave seats are their own category, not folded into unused/barely_used/active — no action is taken against them in this first version, so they're excluded from the £-at-risk total and the actionable list, and shown only as their own group.
"Rare but important" usage (e.g. used rarely but at critical moments) can't be detected from usage data alone, so it isn't handled by any rule.
`cost_per_month` is displayed in GBP (£) — seed values are used as-is, with no real currency conversion.

## Persona changes
None — Maya's problem, needs, and situation (above) were used as described in the brief throughout.
