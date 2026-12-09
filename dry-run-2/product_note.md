# Seat Reclaim — Product Note (Dry Run 2)

## The problem
Maya pays for 1,400 AI licenses and suspects a third are untouched. She needs to know whose seats are idle and what to do about them — in about fifteen minutes a week.

## What "unused" means and why
A seat's activity is measured over a rolling 21-day window:
- 0 active days = **Unused**
- 1-3 active days = **Barely used**
- 4+ active days = **Active**

People on leave and new joiners are excluded from these buckets entirely — they're not reclamation candidates.

Why 21 days: a month is the billing rhythm, but 21 days is a full month of business days, so it captures real work patterns without being fooled by a long weekend.

## What we built
- A summary card first: money at risk in £ from X unused accounts; below it reclaimed counts and bucket sizes (unused X, barely used Y) in smaller text; then the account list.
- Actions per seat: **Nudge** (available for unused or barely used seats), **Keep**, and **Reclaim**. A nudged seat moves to "ready to reclaim" showing days since nudge — so Maya never yanks a seat without warning the person first.

## What's scoped out (deferred)
- Authentication (Maya is the only user)
- Real vendor integrations (seed data only)
- Actually sending emails/nudges (we record that Maya nudged, we don't send)
- Billing and admin screens
- **Stale nudges** (auto-escalating or expiring old nudges)
- **Team-based medians** (comparing a person's usage to their team's norm)
- **On-leave day scaling** (removing leave days from the 21-day window and rescaling; for now on-leave seats are simply excluded)
- Animations, logos, pixel polish

## How we'd know it helped
- £ reclaimed in the first renewal cycle.
- Percentage of flagged seats acted on (nudged, reclaimed, or kept) within Maya's weekly 15 minutes.
- Nudge-to-reclaim conversion: how many nudged seats go quiet vs. come back to life.

## Decision log
- 2026-12-09 (Slice 1 — Frame): "Unused" = 0 active days in last 21 days; barely used = 1-3; active = 4+. On-leave and new joiners excluded from buckets.
- 2026-12-09 (Slice 1 — Frame): First view = summary card with money at risk in £ from X unused accounts, then reclaimed/bucket counts in smaller text, then account list.
- 2026-12-09 (Slice 1 — Frame): Actions = Nudge (unused or barely used), Keep, Reclaim. Nudged seat moves to "ready to reclaim" showing days since nudge. Rationale: never reclaim without warning first.
- 2026-12-09 (Slice 1 — Frame): Deferred (scoped out): stale nudges, team-based medians, leave-day scaling of the 21-day window, auth, real integrations, email sending, billing, admin screens, polish.
- 2026-12-09 (Session rules): No separate decision-log file — decisions live here in the product note. No commits without explicit approval first. Currency is GBP.

## What we'd do next
- Stale-nudge handling and auto-escalation
- Team-median usage context to avoid punishing efficient users
- Leave-aware scaling of the activity window
- Real vendor data connectors
