# Seat Reclaim: Product Note

Status: discovery complete, V1 scoped. Built on sample data.

## Problem

Maya pays for about 1,400 AI licenses across Claude, OpenAI and Copilot, but vendor dashboards show logins rather than real use. She can't tell which seats are unused, so she can't cut any with confidence before renewal in three months.

## Maya

- **Role (brief):** Head of IT at a 1,200-person company. Senior, not technical, can't read logs.
- **Time (brief):** About 15 minutes a week.
- **Pains (brief):** Dashboards show logins, not use. The CFO wants cuts and she has no defensible list. Some people hold seats on more than one vendor.
- **Fears (accepted):** Taking a seat from someone who needs it. Presenting numbers that don't hold up. Missing the renewal window.
- **Success in 3 months (assumption):** She takes a list of reclaimed seats and a defensible saving into renewal, within about 15 minutes a week.

## Decisions and reasons

| # | Decision | Reason |
|---|---|---|
| 1 | Signal is active days in the last 14 days. | 30 days is too long for a renewal three months out. Daily data is assumed for all three vendors. |
| 2 | Buckets: Idle = 0 days, Barely = 1–3 days, Active = 4+ days. | Clear thresholds with a simple reference point for Maya. |
| 3 | New joiners (seat assigned in the last 30 days) and people on leave are excluded from idle. | They aren't unused, and reclaiming from them would be a visible mistake. |
| 4 | Leave is a tag in V1, shown on sample data. No HR feed. | An HR integration can't be built in 30 minutes. |
| 5 | Nudge, then reclaim. No reclaim without a prior nudge. | Protects against the wrong-reclaim fear. Maya stays in control. |
| 6 | Activity is re-checked at the moment of reclaim. Anyone active since the nudge is blocked. | Stops reclaiming a seat that has come back into use. |
| 7 | A nudged seat that becomes active clears its nudge. If it goes idle again, the cycle restarts with a note "nudged before". | Keeps the status honest. |
| 8 | One table, with an individual Nudge button per row and a "Nudge all idle (N)" bulk button. Bulk skips seats already nudged. | Individual nudges are safe. Bulk makes 15 minutes workable for about 460 idle seats. |
| 9 | A "Days since nudge" column. | Lets Maya decide when to reclaim. |
| 10 | Headline: "$X a year in idle seats, N seats", with "Nudge all idle" directly under it. | One focal point with one obvious action. Money is the language the CFO uses. |
| 11 | Success metric: annual dollars reclaimed (reclaimed seats × price per seat). | It's the number Maya takes to the CFO. |
| 12 | Vendor view sits above the list. On desktop it's the full breakdown table (Idle, Barely, Active, New joiner, On leave, $ at risk per vendor). On mobile it collapses to one line per vendor ("Claude · 120 idle · $X"). Tapping a vendor filters the list. | Gives renewal context before action. The mobile collapse keeps the list near the top. |
| 13 | Active seats sit at the bottom in a collapsed group, "Active (N) ▸". New-joiner and on-leave seats sit in a collapsed "Protected" group. Active rows are read-only. | Keeps focus on seats that need a decision. Still shows the evidence. |
| 14 | Mobile (375px): cards, with the first Nudge button visible without scrolling. | Maya will likely check on her phone. |
| 15 | Empty state: "No idle seats this week. Nothing to do." Error state: "Couldn't load [vendor] usage. Showing data from [date]." | Covers the moments when nothing is idle or something goes wrong. |

## V1 (in scope)

- Headline card with the $ at risk, seat count, and "Nudge all idle".
- Vendor breakdown above the list: full table on desktop, one line per vendor on mobile, filtering on tap.
- One table of seats, tagged by bucket (Idle, Barely, Active, New joiner, On leave). Counted per seat.
- Individual Nudge per row, and bulk "Nudge all idle (N)" that skips already-nudged seats.
- "Days since nudge" column.
- Reclaim button, gated on a prior nudge and blocked if the seat is active since the nudge.
- Collapsed Active and Protected groups at the bottom.
- Empty and error states, plus a 375px layout.
- Sample data covering all five buckets across the three vendors.
- Nudges and reclaims saved locally. Nothing is sent or revoked for real.

## Deferred (out of scope for V1)

- Live Claude, OpenAI and Copilot admin API connections.
- CSV upload of real exports.
- HR or leave feed. Leave is sample data only.
- Automatic nudges after X days.
- Real emails sent to users, and real seat revocation in vendor consoles.
- Per-row checkboxes and undo.
- Blended usage score.
- Per-person (de-duplicated) counting across vendors. Seats are counted per seat for V1.
- Authentication, multi-user access, and an audit log.
- A 7-day waiting period before reclaim (replaced by Maya's judgement, using "days since nudge").
- Price per seat from real contracts.

## Assumptions

- Daily active data is available for all three vendors (Step 5). Not yet checked.
- Each vendor exports an assigned date, used to identify new joiners.
- Sample price per seat stands in for contract pricing.
- All three vendors renew on the same date.
- Nudges are simulated, with state saved locally.
- Leave is set manually on sample data.
- Seats are counted per seat, not per person. A person with two licences counts twice.

## Open questions

- None blocking V1. Per-person counting across vendors is deferred.

## Verification

- Vendor rows sum to 1,400 seats, counted per seat.
- Maya's 10-second test: she reads the headline and knows what to do.
- Nudge one seat, then bulk nudge, and confirm the nudged seat is skipped.
- Reclaim is blocked without a nudge, and blocked when the seat is active after the nudge.
- Re-idle restarts the cycle with "nudged before".
- Layout works at 375px with the first Nudge visible without scrolling.
- Force the empty and error states.
