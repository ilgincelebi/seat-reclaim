# Product Update Log

This file records key decisions made during the development of Seat Reclaim.

## Format
- Date: Decision summary and rationale

## Entries

- 2026-12-09 (Slice 1 — Frame): "Unused" = 0 active days in last 21 days; barely used = 1-3; active = 4+. On-leave and new joiners excluded from buckets.
- 2026-12-09 (Slice 1 — Frame): First view = summary card with money at risk from X unused accounts, then reclaimed/bucket counts in smaller text, then account list.
- 2026-12-09 (Slice 1 — Frame): Actions = Nudge (unused or barely used), Keep, Reclaim. Nudged seat moves to "ready to reclaim" showing days since nudge. Rationale: never reclaim without warning first.
- 2026-12-09 (Slice 1 — Frame): Deferred (scoped out): stale nudges, team-based medians, leave-day scaling of the 21-day window, auth, real integrations, email sending, billing, admin screens, polish.
